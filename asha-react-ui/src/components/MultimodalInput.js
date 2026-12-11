import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCamera, FaMicrophone, FaStop, FaUpload, FaTrash, FaEye, FaFileImage, FaFilePdf, FaFileAlt, FaSave, FaShare } from 'react-icons/fa';
import { useLanguage } from './LanguageProvider';
import './MultimodalInput.css';

const MultimodalInput = ({ language, onClose, patientId }) => {
  const { getCurrentLanguageClass } = useLanguage();
  const [activeMode, setActiveMode] = useState('camera'); // camera, voice, upload
  const [capturedImages, setCapturedImages] = useState([]);
  const [recordings, setRecordings] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [currentAnalysis, setCurrentAnalysis] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (activeMode === 'camera') {
      initializeCamera();
    }
    return () => {
      stopCamera();
      stopRecording();
    };
  }, [activeMode]);

  const initializeCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment', // Use back camera for documents
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert(language === 'hindi' ? 'कैमरा एक्सेस करने में त्रुटि' : 'Error accessing camera');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0);
      
      canvas.toBlob((blob) => {
        const imageData = {
          id: Date.now(),
          blob: blob,
          url: URL.createObjectURL(blob),
          timestamp: new Date().toISOString(),
          type: 'camera_capture',
          analyzed: false
        };
        setCapturedImages(prev => [...prev, imageData]);
        
        // Auto-analyze the captured image
        analyzeImage(imageData);
      }, 'image/jpeg', 0.9);
    }
  };

  const startVoiceRecording = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language === 'hindi' ? 'hi-IN' : 'en-US';
      
      recognition.onstart = () => {
        setIsRecording(true);
      };
      
      recognition.onresult = (event) => {
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          const recordingData = {
            id: Date.now(),
            transcript: finalTranscript,
            timestamp: new Date().toISOString(),
            language: language,
            analyzed: false
          };
          setRecordings(prev => [...prev, recordingData]);
          analyzeVoiceInput(recordingData);
        }
      };
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };
      
      recognition.onend = () => {
        setIsRecording(false);
      };
      
      recognitionRef.current = recognition;
      recognition.start();
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    
    files.forEach(file => {
      const fileData = {
        id: Date.now() + Math.random(),
        file: file,
        url: URL.createObjectURL(file),
        name: file.name,
        type: file.type,
        size: file.size,
        timestamp: new Date().toISOString(),
        analyzed: false
      };
      
      setUploadedFiles(prev => [...prev, fileData]);
      
      // Auto-analyze uploaded files
      if (file.type.startsWith('image/')) {
        analyzeImage(fileData);
      } else {
        analyzeDocument(fileData);
      }
    });
    
    // Reset file input
    event.target.value = '';
  };

  const analyzeImage = async (imageData) => {
    setIsAnalyzing(true);
    setCurrentAnalysis(`${language === 'hindi' ? 'छवि का विश्लेषण कर रहे हैं' : 'Analyzing image'}...`);
    
    try {
      // Simulate AI analysis - In real implementation, this would call an AI service
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock analysis results based on common medical scenarios
      const mockResults = [
        {
          type: 'prescription',
          confidence: 0.89,
          findings: language === 'hindi' 
            ? 'दवा का नुस्खा पहचाना गया - पैरासिटामोल 500mg, दिन में 3 बार'
            : 'Prescription detected - Paracetamol 500mg, 3 times daily',
          recommendations: language === 'hindi'
            ? 'खुराक और समय की पुष्टि करें'
            : 'Verify dosage and timing'
        },
        {
          type: 'lab_report',
          confidence: 0.95,
          findings: language === 'hindi'
            ? 'रक्त परीक्षण रिपोर्ट - हीमोग्लोबिन 11.5 g/dL'
            : 'Blood test report - Hemoglobin 11.5 g/dL',
          recommendations: language === 'hindi'
            ? 'हल्की एनीमिया, आयरन की जांच करें'
            : 'Mild anemia, check iron levels'
        },
        {
          type: 'skin_condition',
          confidence: 0.76,
          findings: language === 'hindi'
            ? 'त्वचा पर लालिमा और सूजन दिखाई दे रही है'
            : 'Skin showing redness and inflammation',
          recommendations: language === 'hindi'
            ? 'डॉक्टर से सलाह लें, एंटीसेप्टिक लगाएं'
            : 'Consult doctor, apply antiseptic'
        }
      ];
      
      const randomResult = mockResults[Math.floor(Math.random() * mockResults.length)];
      
      // Update image data with analysis
      if (imageData.type === 'camera_capture') {
        setCapturedImages(prev => prev.map(img => 
          img.id === imageData.id ? { ...img, analysis: randomResult, analyzed: true } : img
        ));
      } else {
        setUploadedFiles(prev => prev.map(file => 
          file.id === imageData.id ? { ...file, analysis: randomResult, analyzed: true } : file
        ));
      }
      
      setAnalysisResults(randomResult);
      
    } catch (error) {
      console.error('Error analyzing image:', error);
      setCurrentAnalysis(language === 'hindi' ? 'विश्लेषण में त्रुटि' : 'Analysis error');
    } finally {
      setIsAnalyzing(false);
      setTimeout(() => setCurrentAnalysis(''), 3000);
    }
  };

  const analyzeVoiceInput = async (recordingData) => {
    setIsAnalyzing(true);
    setCurrentAnalysis(`${language === 'hindi' ? 'आवाज़ का विश्लेषण कर रहे हैं' : 'Analyzing voice input'}...`);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const transcript = recordingData.transcript.toLowerCase();
      let analysis = {
        type: 'voice_symptoms',
        confidence: 0.85,
        findings: '',
        recommendations: ''
      };
      
      // Analyze symptoms from voice input
      if (transcript.includes('fever') || transcript.includes('बुखार')) {
        analysis.findings = language === 'hindi' 
          ? 'बुखार के लक्षण पहचाने गए'
          : 'Fever symptoms detected';
        analysis.recommendations = language === 'hindi'
          ? 'तापमान मापें, पानी पिएं'
          : 'Measure temperature, drink fluids';
      } else if (transcript.includes('pain') || transcript.includes('दर्द')) {
        analysis.findings = language === 'hindi'
          ? 'दर्द की शिकायत दर्ज की गई'
          : 'Pain complaint recorded';
        analysis.recommendations = language === 'hindi'
          ? 'दर्द की जगह और तीव्रता बताएं'
          : 'Specify location and intensity of pain';
      } else {
        analysis.findings = language === 'hindi'
          ? 'लक्षणों की जानकारी दर्ज की गई'
          : 'Symptom information recorded';
        analysis.recommendations = language === 'hindi'
          ? 'और विस्तृत जानकारी दें'
          : 'Provide more detailed information';
      }
      
      setRecordings(prev => prev.map(rec => 
        rec.id === recordingData.id ? { ...rec, analysis: analysis, analyzed: true } : rec
      ));
      
      setAnalysisResults(analysis);
      
    } catch (error) {
      console.error('Error analyzing voice:', error);
    } finally {
      setIsAnalyzing(false);
      setTimeout(() => setCurrentAnalysis(''), 3000);
    }
  };

  const analyzeDocument = async (fileData) => {
    setIsAnalyzing(true);
    setCurrentAnalysis(`${language === 'hindi' ? 'दस्तावेज़ का विश्लेषण कर रहे हैं' : 'Analyzing document'}...`);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const analysis = {
        type: 'document',
        confidence: 0.82,
        findings: language === 'hindi'
          ? `${fileData.name} दस्तावेज़ सफलतापूर्वक अपलोड किया गया`
          : `${fileData.name} document successfully uploaded`,
        recommendations: language === 'hindi'
          ? 'दस्तावेज़ की समीक्षा करें'
          : 'Review document contents'
      };
      
      setUploadedFiles(prev => prev.map(file => 
        file.id === fileData.id ? { ...file, analysis: analysis, analyzed: true } : file
      ));
      
    } catch (error) {
      console.error('Error analyzing document:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const deleteItem = (id, type) => {
    if (type === 'image') {
      setCapturedImages(prev => prev.filter(img => img.id !== id));
    } else if (type === 'voice') {
      setRecordings(prev => prev.filter(rec => rec.id !== id));
    } else if (type === 'file') {
      setUploadedFiles(prev => prev.filter(file => file.id !== id));
    }
  };

  const saveSession = async () => {
    const sessionData = {
      patientId: patientId,
      timestamp: new Date().toISOString(),
      images: capturedImages,
      voiceRecordings: recordings,
      uploadedFiles: uploadedFiles,
      language: language
    };
    
    try {
      // In real implementation, save to database
      console.log('Saving multimodal session:', sessionData);
      localStorage.setItem(`multimodal_session_${Date.now()}`, JSON.stringify(sessionData));
      
      alert(language === 'hindi' 
        ? 'सत्र सफलतापूर्वक सेव किया गया'
        : 'Session saved successfully'
      );
    } catch (error) {
      console.error('Error saving session:', error);
      alert(language === 'hindi' ? 'सेव करने में त्रुटि' : 'Error saving session');
    }
  };

  const getFileIcon = (fileType) => {
    if (fileType.startsWith('image/')) return FaFileImage;
    if (fileType.includes('pdf')) return FaFilePdf;
    return FaFileAlt;
  };

  return (
    <div className="multimodal-overlay">
      <div className="multimodal-container">
        {/* Header */}
        <div className="multimodal-header">
          <h1 className={getCurrentLanguageClass()}>
            {language === 'hindi' ? '📸 बहुआयामी इनपुट सिस्टम' : '📸 Multimodal Input System'}
          </h1>
          <button className="close-multimodal" onClick={onClose}>✕</button>
        </div>

        {/* Mode Selector */}
        <div className="mode-selector">
          <button 
            className={`mode-btn ${activeMode === 'camera' ? 'active' : ''}`}
            onClick={() => setActiveMode('camera')}
          >
            <FaCamera />
            {language === 'hindi' ? 'कैमरा' : 'Camera'}
          </button>
          <button 
            className={`mode-btn ${activeMode === 'voice' ? 'active' : ''}`}
            onClick={() => setActiveMode('voice')}
          >
            <FaMicrophone />
            {language === 'hindi' ? 'आवाज़' : 'Voice'}
          </button>
          <button 
            className={`mode-btn ${activeMode === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveMode('upload')}
          >
            <FaUpload />
            {language === 'hindi' ? 'अपलोड' : 'Upload'}
          </button>
        </div>

        {/* Analysis Status */}
        {(isAnalyzing || currentAnalysis) && (
          <div className="analysis-status">
            <div className="analysis-spinner"></div>
            <span>{currentAnalysis}</span>
          </div>
        )}

        {/* Content Area */}
        <div className="multimodal-content">
          {/* Camera Mode */}
          {activeMode === 'camera' && (
            <div className="camera-section">
              <div className="camera-container">
                <video ref={videoRef} autoPlay playsInline />
                <canvas ref={canvasRef} style={{ display: 'none' }} />
                <div className="camera-overlay">
                  <div className="capture-guidelines">
                    <p className={getCurrentLanguageClass()}>
                      {language === 'hindi' 
                        ? 'दस्तावेज़ को फ्रेम में रखें'
                        : 'Keep document within frame'
                      }
                    </p>
                  </div>
                </div>
              </div>
              <button className="capture-btn" onClick={captureImage}>
                <FaCamera />
                {language === 'hindi' ? 'कैप्चर करें' : 'Capture'}
              </button>
            </div>
          )}

          {/* Voice Mode */}
          {activeMode === 'voice' && (
            <div className="voice-section">
              <div className="voice-recorder">
                <motion.button
                  className={`voice-btn ${isRecording ? 'recording' : ''}`}
                  onClick={isRecording ? stopRecording : startVoiceRecording}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  animate={isRecording ? {
                    scale: [1, 1.1, 1],
                    boxShadow: ['0 0 0 0 rgba(59, 130, 246, 0.7)', '0 0 0 20px rgba(59, 130, 246, 0)']
                  } : {}}
                  transition={{ duration: 1.5, repeat: isRecording ? Infinity : 0 }}
                >
                  {isRecording ? <FaStop /> : <FaMicrophone />}
                </motion.button>
                <p className="voice-status">
                  {isRecording 
                    ? (language === 'hindi' ? 'सुन रहा है...' : 'Listening...') 
                    : (language === 'hindi' ? 'लक्षण बताएं' : 'Describe symptoms')
                  }
                </p>
              </div>
            </div>
          )}

          {/* Upload Mode */}
          {activeMode === 'upload' && (
            <div className="upload-section">
              <div 
                className="upload-area"
                onClick={() => fileInputRef.current?.click()}
              >
                <FaUpload className="upload-icon" />
                <p className={getCurrentLanguageClass()}>
                  {language === 'hindi' 
                    ? 'फाइल अपलोड करने के लिए क्लिक करें'
                    : 'Click to upload files'
                  }
                </p>
                <small>
                  {language === 'hindi' 
                    ? 'छवियां, PDF, दस्तावेज़ समर्थित हैं'
                    : 'Images, PDFs, documents supported'
                  }
                </small>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="results-section">
          {/* Captured Images */}
          {capturedImages.length > 0 && (
            <div className="results-category">
              <h3>{language === 'hindi' ? '📸 कैप्चर की गई छवियां' : '📸 Captured Images'}</h3>
              <div className="results-grid">
                {capturedImages.map(image => (
                  <div key={image.id} className="result-item">
                    <img src={image.url} alt="Captured" />
                    <div className="result-overlay">
                      <button onClick={() => deleteItem(image.id, 'image')}>
                        <FaTrash />
                      </button>
                    </div>
                    {image.analysis && (
                      <div className="analysis-result">
                        <small>{image.analysis.findings}</small>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Voice Recordings */}
          {recordings.length > 0 && (
            <div className="results-category">
              <h3>{language === 'hindi' ? '🎤 आवाज़ रिकॉर्डिंग' : '🎤 Voice Recordings'}</h3>
              <div className="voice-results">
                {recordings.map(recording => (
                  <div key={recording.id} className="voice-result-item">
                    <div className="voice-transcript">
                      <p>"{recording.transcript}"</p>
                      <small>{new Date(recording.timestamp).toLocaleTimeString()}</small>
                    </div>
                    <button onClick={() => deleteItem(recording.id, 'voice')}>
                      <FaTrash />
                    </button>
                    {recording.analysis && (
                      <div className="analysis-result">
                        <small>{recording.analysis.findings}</small>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Uploaded Files */}
          {uploadedFiles.length > 0 && (
            <div className="results-category">
              <h3>{language === 'hindi' ? '📁 अपलोड की गई फाइलें' : '📁 Uploaded Files'}</h3>
              <div className="file-results">
                {uploadedFiles.map(file => {
                  const IconComponent = getFileIcon(file.type);
                  return (
                    <div key={file.id} className="file-result-item">
                      <div className="file-info">
                        <IconComponent className="file-icon" />
                        <div>
                          <p>{file.name}</p>
                          <small>{(file.size / 1024).toFixed(1)} KB</small>
                        </div>
                      </div>
                      <button onClick={() => deleteItem(file.id, 'file')}>
                        <FaTrash />
                      </button>
                      {file.analysis && (
                        <div className="analysis-result">
                          <small>{file.analysis.findings}</small>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="multimodal-actions">
          <button className="action-btn save-btn" onClick={saveSession}>
            <FaSave />
            {language === 'hindi' ? 'सेव करें' : 'Save Session'}
          </button>
          <button className="action-btn share-btn">
            <FaShare />
            {language === 'hindi' ? 'शेयर करें' : 'Share'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MultimodalInput;