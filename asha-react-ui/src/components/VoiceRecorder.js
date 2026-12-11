import React, { useState, useRef, useEffect } from 'react';
import { FaMicrophone, FaStop, FaPlay, FaPause, FaUpload, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from './LanguageProvider';
import FormSelector from './FormSelector';
import RecordViewer from './RecordViewer';
import apiService from '../services/apiService';
import './VoiceRecorder.css';

const VoiceRecorder = () => {
  const { t, getCurrentLanguageClass } = useLanguage();
  
  // Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedRecord, setProcessedRecord] = useState(null);
  const [savedRecord, setSavedRecord] = useState(null);
  
  // Form states
  const [selectedFormType, setSelectedFormType] = useState('patient_visit');
  const [language, setLanguage] = useState('english');
  
  // Refs
  const mediaRecorderRef = useRef(null);
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  // Sample inputs for each form type
  const sampleInputs = {
    patient_visit: {
      english: "Patient Rajesh Kumar, 42 year old male, fever 101 degrees for 3 days, headache, body pain, blood pressure 130 over 85, gave paracetamol tablets, refer to PHC if worse.",
      hindi: "मरीज़ राजेश कुमार, 42 साल का पुरुष, 3 दिन से 101 डिग्री बुखार, सिरदर्द, शरीर में दर्द, ब्लड प्रेशर 130/85, पैरासिटामोल दी, बिगड़े तो PHC भेजें।"
    },
    anc_visit: {
      english: "ANC visit Priya Sharma, 26 years old, 28 weeks pregnant, weight 58 kg, blood pressure 120 over 80, hemoglobin 9.5, gave iron tablets, next visit 4 weeks.",
      hindi: "ANC विज़िट प्रिया शर्मा, 26 साल, 28 सप्ताह गर्भवती, वजन 58 किलो, ब्लड प्रेशर 120/80, हीमोग्लोबिन 9.5, आयरन टैबलेट दी, अगली विज़िट 4 सप्ताह।"
    },
    immunization: {
      english: "Baby Ananya, 6 months old, gave DPT third dose, OPV third dose, hepatitis B vaccine, weight 7.2 kg, mild fever last time, next measles vaccine at 9 months.",
      hindi: "बच्ची अनन्या, 6 महीने की, DPT तीसरा डोज़, OPV तीसरा डोज़, हेपेटाइटिस B वैक्सीन दी, वजन 7.2 किलो, पिछली बार हल्का बुखार, 9 महीने में खसरा।"
    },
    tb_followup: {
      english: "TB followup Suresh Patel, 35 years old, month 4 treatment, taking medicines regularly, cough improved, appetite better, weight 55 kg, no side effects.",
      hindi: "TB फॉलो-अप सुरेश पटेल, 35 साल, चौथा महीना इलाज, दवा नियमित ले रहे, खांसी में सुधार, भूख बेहतर, वजन 55 किलो, कोई साइड इफेक्ट नहीं।"
    },
    village_survey: {
      english: "Surveyed 30 households, 150 people, 4 pregnant women, 12 children missed vaccination, fever in 8 people, diarrhea 6 children, dirty water 20 houses, urgent attention needed.",
      hindi: "30 घरों का सर्वे, 150 लोग, 4 गर्भवती महिलाएं, 12 बच्चों के टीके छूटे, 8 में बुखार, 6 बच्चों में दस्त, 20 घरों में गंदा पानी, तुरंत ध्यान चाहिए।"
    },
    medicine_distribution: {
      english: "Distributed to 25 people, paracetamol 15 patients, ORS 8 patients, iron tablets 6 pregnant women, zinc 4 children, need more zinc tablets, stock remaining 50 paracetamol.",
      hindi: "25 लोगों को वितरण, पैरासिटामोल 15 मरीज़, ORS 8 मरीज़, आयरन टैबलेट 6 गर्भवती, जिंक 4 बच्चे, और जिंक चाहिए, 50 पैरासिटामोल बचे।"
    }
  };

  // Timer effect
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000  // 16kHz sample rate for better Whisper compatibility
        } 
      });
      streamRef.current = stream;
      
      // Try to use WAV format for better Whisper compatibility
      let options = {};
      if (MediaRecorder.isTypeSupported('audio/wav')) {
        options.mimeType = 'audio/wav';
      } else if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        options.mimeType = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        options.mimeType = 'audio/mp4';
      }
      
      console.log('Recording with options:', options);
      
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        
        // Stop the stream
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      setAudioBlob(null);
      setAudioUrl(null);
      setProcessedRecord(null);
      setSavedRecord(null);
      
      toast.success(language === 'hindi' ? 'रिकॉर्डिंग शुरू' : 'Recording started');
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error(language === 'hindi' ? 'रिकॉर्डिंग शुरू नहीं हो सकी' : 'Could not start recording');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.success(language === 'hindi' ? 'रिकॉर्डिंग बंद' : 'Recording stopped');
    }
  };

  const playAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setAudioBlob(file);
      setAudioUrl(URL.createObjectURL(file));
      setProcessedRecord(null);
      setSavedRecord(null);
      toast.success(language === 'hindi' ? 'फ़ाइल अपलोड हुई' : 'File uploaded');
    }
  };

  const processAudio = async () => {
    if (!audioBlob) {
      toast.error(language === 'hindi' ? 'पहले ऑडियो रिकॉर्ड करें' : 'Please record audio first');
      return;
    }

    setIsProcessing(true);
    setSavedRecord(null); // Reset saved state when processing new audio
    
    try {
      const result = await apiService.processAudio(audioBlob, selectedFormType, language);
      setProcessedRecord(result);
      toast.success(language === 'hindi' ? 'ऑडियो प्रोसेस हुआ' : 'Audio processed successfully');
    } catch (error) {
      console.error('Error processing audio:', error);
      toast.error(language === 'hindi' ? 'प्रोसेसिंग में त्रुटि' : 'Processing failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRecordSaved = (saved) => {
    setSavedRecord(saved);
    toast.success(
      language === 'hindi' 
        ? 'रिपोर्ट सफलतापूर्वक डेटाबेस में सेव की गई। अब आप इसे "View Records" में देख सकते हैं।' 
        : 'Report successfully saved to database. You can now view it in "View Records" section.'
    );
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getSampleInput = () => {
    const sample = sampleInputs[selectedFormType];
    if (language === 'hindi') return sample.hindi;
    if (language === 'bilingual') return `${sample.english}\n\n${sample.hindi}`;
    return sample.english;
  };

  return (
    <div className="voice-recorder fade-in">
      <div className="recorder-header">
        <h2 className={`heading-2 ${getCurrentLanguageClass()}`}>
          Voice Recording
        </h2>
        <p className="recorder-subtitle">
          {language === 'hindi' 
            ? 'मरीज़ की जानकारी स्पष्ट रूप से बोलें'
            : 'Speak patient details clearly for accurate medical records'
          }
        </p>
      </div>

      {/* Form Selection */}
      <div className="card">
        <FormSelector
          selectedFormType={selectedFormType}
          onFormTypeChange={setSelectedFormType}
          language={language}
          onLanguageChange={setLanguage}
        />
      </div>

      {/* Sample Input */}
      <div className="card">
        <h3 className={`heading-3 ${getCurrentLanguageClass()}`}>
          Sample Input Format
        </h3>
        <div className="sample-input">
          <p className={`${getCurrentLanguageClass()}`}>
            {getSampleInput()}
          </p>
        </div>
      </div>

      {/* Recording Controls */}
      <div className="card">
        <div className={`recording-section-modern ${isRecording ? 'recording-active-modern' : ''}`}>
          <div className="recording-controls">
            {!isRecording ? (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="record-button-modern"
                onClick={startRecording}
                disabled={isProcessing}
              >
                <FaMicrophone />
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="record-button-modern recording"
                onClick={stopRecording}
              >
                <FaStop />
              </motion.button>
            )}

            <div className="recording-text">
              <h3 className={`heading-3 ${getCurrentLanguageClass()}`}>
                {!isRecording ? t('start_recording') : t('stop_recording')}
              </h3>
              <p className={`text-sm ${getCurrentLanguageClass()}`}>
                {language === 'hindi' 
                  ? 'माइक्रोफ़ोन बटन दबाकर रिकॉर्डिंग शुरू करें'
                  : 'Press the microphone button to start recording'
                }
              </p>
            </div>

            <div className="file-upload">
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                id="audio-upload"
                className="file-input"
              />
              <label htmlFor="audio-upload" className="btn-modern btn-modern-secondary">
                <FaUpload />
                {language === 'hindi' ? 'फ़ाइल अपलोड करें' : 'Upload File'}
              </label>
            </div>
          </div>

          <AnimatePresence>
            {isRecording && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="recording-indicator"
              >
                <div className="recording-status">
                  <div className="recording-pulse"></div>
                  <span className={getCurrentLanguageClass()}>
                    {t('recording')}
                  </span>
                </div>
                <div className="recording-timer">
                  {formatTime(recordingTime)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Audio Player */}
        {audioUrl && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="audio-player"
          >
            <div className="player-controls">
              <button
                className="btn-modern btn-modern-secondary"
                onClick={playAudio}
              >
                {isPlaying ? <FaPause /> : <FaPlay />}
                {isPlaying 
                  ? (language === 'hindi' ? 'रोकें' : 'Pause')
                  : (language === 'hindi' ? 'चलाएं' : 'Play')
                }
              </button>
              
              <audio
                ref={audioRef}
                src={audioUrl}
                onEnded={() => setIsPlaying(false)}
                controls
                className="audio-element"
              />
            </div>

            <div className="process-section">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-modern btn-modern-primary process-btn"
                onClick={processAudio}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <FaSpinner className="spinning" />
                    {language === 'hindi' ? 'प्रोसेसिंग...' : 'Processing...'}
                  </>
                ) : (
                  <>
                    Process Audio Recording
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Processed Record */}
      {processedRecord && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <RecordViewer 
            record={processedRecord} 
            language={language} 
            onRecordSaved={handleRecordSaved}
          />
        </motion.div>
      )}
    </div>
  );
};

export default VoiceRecorder;