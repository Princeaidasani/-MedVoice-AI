import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FaMicrophone, FaStop, FaCheck, FaDownload, FaFilePdf, FaGlobe } from 'react-icons/fa';
import { useLanguage } from './LanguageProvider';
import PDFGenerator from '../utils/PDFGenerator';
import GovernmentPortalIntegrator from '../utils/GovernmentPortalIntegrator';
import './AutoFormFiller.css';

const AutoFormFiller = ({ language, onClose }) => {
  const { getCurrentLanguageClass } = useLanguage();
  const [isListening, setIsListening] = useState(false);
  const [voiceInput, setVoiceInput] = useState('');
  const [selectedForm, setSelectedForm] = useState('mcts');
  const [extractedData, setExtractedData] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedFields, setCompletedFields] = useState(new Set());
  const [formProgress, setFormProgress] = useState(0);
  // Memoize recognition initialization to avoid recreating on every render
  const initializeRecognition = useMemo(() => {
    if (window.SpeechRecognition || window.webkitSpeechRecognition) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language === 'hindi' ? 'hi-IN' : 'en-IN';
      return recognition;
    }
    return null;
  }, [language]);

  const recognitionRef = useRef(initializeRecognition);
  const pdfGenerator = useRef(new PDFGenerator());
  const portalIntegrator = useRef(new GovernmentPortalIntegrator());

  const formTypes = {
    mcts: {
      name: language === 'hindi' ? 'MCTS - मातृ एवं शिशु ट्रैकिंग सिस्टम' : 'MCTS - Mother & Child Tracking System',
      description: language === 'hindi' ? 'गर्भवती महिलाओं और बच्चों की ट्रैकिंग' : 'Tracking pregnant women and children',
      icon: '🤱',
      color: '#ec4899'
    },
    jsy: {
      name: language === 'hindi' ? 'JSY - जननी सुरक्षा योजना' : 'JSY - Janani Suraksha Yojana',
      description: language === 'hindi' ? 'प्रसव लाभ योजना फॉर्म' : 'Delivery benefit scheme form',
      icon: '👶',
      color: '#10b981'
    },
    rch: {
      name: language === 'hindi' ? 'RCH - प्रजनन एवं बाल स्वास्थ्य' : 'RCH - Reproductive & Child Health',
      description: language === 'hindi' ? 'व्यापक स्वास्थ्य पोर्टल फॉर्म' : 'Comprehensive health portal form',
      icon: '🏥',
      color: '#3b82f6'
    }
  };

  const formFields = useMemo(() => ({
    mcts: [
      { key: 'motherName', label: language === 'hindi' ? 'माता का नाम' : "Mother's Name", type: 'text', required: true },
      { key: 'motherAge', label: language === 'hindi' ? 'माता की आयु' : "Mother's Age", type: 'number', required: true },
      { key: 'husbandName', label: language === 'hindi' ? 'पति का नाम' : "Husband's Name", type: 'text', required: true },
      { key: 'address', label: language === 'hindi' ? 'पता' : 'Address', type: 'text', required: true },
      { key: 'village', label: language === 'hindi' ? 'गांव' : 'Village', type: 'text', required: true },
      { key: 'phoneNumber', label: language === 'hindi' ? 'फोन नंबर' : 'Phone Number', type: 'tel', required: true },
      { key: 'pregnancyMonth', label: language === 'hindi' ? 'गर्भावस्था का महीना' : 'Pregnancy Month', type: 'number', required: true },
      { key: 'lmp', label: language === 'hindi' ? 'अंतिम मासिक धर्म' : 'Last Menstrual Period', type: 'date', required: true },
      { key: 'edd', label: language === 'hindi' ? 'प्रसव की संभावित तारीख' : 'Expected Delivery Date', type: 'date', required: true },
      { key: 'gravida', label: language === 'hindi' ? 'गर्भधारण संख्या' : 'Gravida', type: 'number', required: false },
      { key: 'para', label: language === 'hindi' ? 'प्रसव संख्या' : 'Para', type: 'number', required: false }
    ],
    jsy: [
      { key: 'beneficiaryName', label: language === 'hindi' ? 'लाभार्थी का नाम' : 'Beneficiary Name', type: 'text', required: true },
      { key: 'beneficiaryAge', label: language === 'hindi' ? 'लाभार्थी की आयु' : 'Beneficiary Age', type: 'number', required: true },
      { key: 'aadharNumber', label: language === 'hindi' ? 'आधार नंबर' : 'Aadhar Number', type: 'text', required: true },
      { key: 'bplCardNumber', label: language === 'hindi' ? 'BPL कार्ड नंबर' : 'BPL Card Number', type: 'text', required: false },
      { key: 'deliveryDate', label: language === 'hindi' ? 'प्रसव की तारीख' : 'Delivery Date', type: 'date', required: true },
      { key: 'deliveryPlace', label: language === 'hindi' ? 'प्रसव स्थान' : 'Place of Delivery', type: 'text', required: true },
      { key: 'childGender', label: language === 'hindi' ? 'बच्चे का लिंग' : 'Child Gender', type: 'select', options: ['Male/पुरुष', 'Female/महिला'], required: true },
      { key: 'childWeight', label: language === 'hindi' ? 'बच्चे का वजन' : 'Child Weight (kg)', type: 'number', required: true },
      { key: 'bankAccountNumber', label: language === 'hindi' ? 'बैंक खाता नंबर' : 'Bank Account Number', type: 'text', required: true },
      { key: 'ifscCode', label: language === 'hindi' ? 'IFSC कोड' : 'IFSC Code', type: 'text', required: true }
    ],
    rch: [
      { key: 'patientName', label: language === 'hindi' ? 'रोगी का नाम' : 'Patient Name', type: 'text', required: true },
      { key: 'patientAge', label: language === 'hindi' ? 'रोगी की आयु' : 'Patient Age', type: 'number', required: true },
      { key: 'patientGender', label: language === 'hindi' ? 'रोगी का लिंग' : 'Patient Gender', type: 'select', options: ['Male/पुरुष', 'Female/महिला'], required: true },
      { key: 'guardianName', label: language === 'hindi' ? 'अभिभावक का नाम' : 'Guardian Name', type: 'text', required: false },
      { key: 'registrationNumber', label: language === 'hindi' ? 'पंजीकरण संख्या' : 'Registration Number', type: 'text', required: true },
      { key: 'visitDate', label: language === 'hindi' ? 'भेंट की तारीख' : 'Visit Date', type: 'date', required: true },
      { key: 'healthCondition', label: language === 'hindi' ? 'स्वास्थ्य स्थिति' : 'Health Condition', type: 'text', required: true },
      { key: 'treatment', label: language === 'hindi' ? 'उपचार' : 'Treatment', type: 'text', required: false },
      { key: 'nextVisit', label: language === 'hindi' ? 'अगली भेंट' : 'Next Visit', type: 'date', required: false },
      { key: 'remarks', label: language === 'hindi' ? 'टिप्पणी' : 'Remarks', type: 'textarea', required: false }
    ]
  }), [language]);

  const calculateProgress = useCallback(() => {
    const fields = formFields[selectedForm];
    const requiredFields = fields.filter(field => field.required);
    const filledRequiredFields = requiredFields.filter(field => extractedData[field.key]);
    const progress = (filledRequiredFields.length / requiredFields.length) * 100;
    setFormProgress(progress);
  }, [extractedData, selectedForm, formFields]);

  useEffect(() => {
    if (initializeRecognition) {
      recognitionRef.current = initializeRecognition;
    }
  }, [initializeRecognition]);

  useEffect(() => {
    calculateProgress();
  }, [calculateProgress]);

  const startVoiceRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language === 'hindi' ? 'hi-IN' : 'en-US';
      
      recognition.onstart = () => {
        setIsListening(true);
      };
      
      recognition.onresult = (event) => {
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          setVoiceInput(prev => prev + ' ' + finalTranscript);
          processVoiceInput(finalTranscript);
        }
      };
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognitionRef.current = recognition;
      recognition.start();
    }
  };

  const stopVoiceRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const processVoiceInput = async (transcript) => {
    setIsProcessing(true);
    
    try {
      // Advanced AI processing to extract structured data from voice
      const extracted = await extractFormData(transcript, selectedForm);
      
      setExtractedData(prev => ({
        ...prev,
        ...extracted
      }));
      
      // Update completed fields
      const newCompletedFields = new Set(completedFields);
      Object.keys(extracted).forEach(key => {
        if (extracted[key]) {
          newCompletedFields.add(key);
        }
      });
      setCompletedFields(newCompletedFields);
      
    } catch (error) {
      console.error('Error processing voice input:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const extractFormData = async (transcript, formType) => {
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const text = transcript.toLowerCase();
    const extracted = {};
    
    // Advanced pattern matching for different form types
    if (formType === 'mcts') {
      // Extract mother's name
      const namePatterns = [
        /(?:mother'?s?\s+name\s+(?:is\s+)?|माता\s+का\s+नाम\s+|name\s+(?:is\s+)?)([\w\s]+?)(?:\s*,|\s+age|\s+is|\s*$)/i,
        /(?:name\s+)([\w\s]+?)(?:\s*,|\s+age|\s+is|\s*$)/i
      ];
      
      for (const pattern of namePatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
          extracted.motherName = match[1].trim();
          break;
        }
      }
      
      // Extract age
      const agePatterns = [
        /(?:age\s+(?:is\s+)?|आयु\s+|उम्र\s+)(\d+)/i,
        /(\d+)\s+(?:years?\s+old|साल)/i
      ];
      
      for (const pattern of agePatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
          extracted.motherAge = parseInt(match[1]);
          break;
        }
      }
      
      // Extract pregnancy month
      const pregnancyPatterns = [
        /(\d+)\s+(?:months?\s+pregnant|महीने\s+की\s+गर्भवती)/i,
        /(?:pregnant\s+for\s+|गर्भावस्था\s+)(\d+)\s+(?:months?|महीने)/i
      ];
      
      for (const pattern of pregnancyPatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
          extracted.pregnancyMonth = parseInt(match[1]);
          // Calculate EDD (estimated delivery date)
          if (extracted.pregnancyMonth) {
            const monthsRemaining = 9 - extracted.pregnancyMonth;
            const edd = new Date();
            edd.setMonth(edd.getMonth() + monthsRemaining);
            extracted.edd = edd.toISOString().split('T')[0];
          }
          break;
        }
      }
      
      // Extract husband's name
      const husbandPatterns = [
        /(?:husband'?s?\s+name\s+(?:is\s+)?|पति\s+का\s+नाम\s+)([\w\s]+?)(?:\s*,|\s+lives|\s*$)/i
      ];
      
      for (const pattern of husbandPatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
          extracted.husbandName = match[1].trim();
          break;
        }
      }
      
      // Extract village/address
      const villagePatterns = [
        /(?:village\s+|गांव\s+|lives?\s+in\s+)([\w\s]+?)(?:\s*,|\s*$)/i,
        /(?:from\s+)([\w\s]+?)(?:\s+village|\s*,|\s*$)/i
      ];
      
      for (const pattern of villagePatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
          extracted.village = match[1].trim();
          extracted.address = match[1].trim(); // Use village as address initially
          break;
        }
      }
      
      // Extract phone number
      const phonePatterns = [
        /(?:phone\s+(?:number\s+)?(?:is\s+)?|फोन\s+नंबर\s+|mobile\s+)(\d{10})/i,
        /(\d{10})/i
      ];
      
      for (const pattern of phonePatterns) {
        const match = text.match(pattern);
        if (match && match[1] && match[1].length === 10) {
          extracted.phoneNumber = match[1];
          break;
        }
      }
      
    } else if (formType === 'jsy') {
      // JSY form extraction
      const namePatterns = [
        /(?:beneficiary\s+name\s+(?:is\s+)?|लाभार्थी\s+का\s+नाम\s+|name\s+(?:is\s+)?)([\w\s]+?)(?:\s*,|\s+age|\s*$)/i
      ];
      
      for (const pattern of namePatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
          extracted.beneficiaryName = match[1].trim();
          break;
        }
      }
      
      // Extract delivery information
      if (text.includes('delivered') || text.includes('प्रसव')) {
        extracted.deliveryDate = new Date().toISOString().split('T')[0]; // Today's date as default
        extracted.deliveryPlace = 'Government Hospital'; // Default
      }
      
      // Extract child information
      if (text.includes('boy') || text.includes('लड़का')) {
        extracted.childGender = 'Male/पुरुष';
      } else if (text.includes('girl') || text.includes('लड़की')) {
        extracted.childGender = 'Female/महिला';
      }
      
      // Extract weight
      const weightPatterns = [
        /(?:weight\s+(?:is\s+)?|वजन\s+)(\d+(?:\.\d+)?)\s*(?:kg|किलो)/i,
        /(\d+(?:\.\d+)?)\s*(?:kg|किलो)/i
      ];
      
      for (const pattern of weightPatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
          extracted.childWeight = parseFloat(match[1]);
          break;
        }
      }
      
    } else if (formType === 'rch') {
      // RCH form extraction
      const namePatterns = [
        /(?:patient\s+name\s+(?:is\s+)?|रोगी\s+का\s+नाम\s+|name\s+(?:is\s+)?)([\w\s]+?)(?:\s*,|\s+age|\s*$)/i
      ];
      
      for (const pattern of namePatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
          extracted.patientName = match[1].trim();
          break;
        }
      }
      
      // Extract health condition
      const conditionPatterns = [
        /(?:condition\s+(?:is\s+)?|बीमारी\s+|problem\s+(?:is\s+)?)([\w\s]+?)(?:\s*,|\s+treatment|\s*$)/i,
        /(?:suffering\s+from\s+|has\s+)([\w\s]+?)(?:\s*,|\s*$)/i
      ];
      
      for (const pattern of conditionPatterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
          extracted.healthCondition = match[1].trim();
          break;
        }
      }
      
      // Set visit date to today
      extracted.visitDate = new Date().toISOString().split('T')[0];
      
      // Generate registration number
      if (!extracted.registrationNumber) {
        extracted.registrationNumber = 'RCH' + Date.now().toString().slice(-6);
      }
    }
    
    return extracted;
  };

  const handleFieldChange = (fieldKey, value) => {
    setExtractedData(prev => ({
      ...prev,
      [fieldKey]: value
    }));
    
    if (value) {
      setCompletedFields(prev => new Set([...prev, fieldKey]));
    } else {
      setCompletedFields(prev => {
        const newSet = new Set(prev);
        newSet.delete(fieldKey);
        return newSet;
      });
    }
  };

  const saveForm = async () => {
    try {
      // Generate PDF
      const pdf = await pdfGenerator.current.generateFormPDF(selectedForm, extractedData, language);
      const filename = `${selectedForm}_form_${new Date().toISOString().split('T')[0]}.pdf`;
      
      // Download PDF
      pdf.save(filename);
      
      // Also save form data to localStorage for backup
      const formData = {
        formType: selectedForm,
        data: extractedData,
        timestamp: new Date().toISOString(),
        progress: formProgress,
        completedFields: Array.from(completedFields),
        savedAsPDF: true,
        pdfFilename: filename
      };
      
      localStorage.setItem(`form_${selectedForm}_${Date.now()}`, JSON.stringify(formData));
      
      alert(language === 'hindi' 
        ? `फॉर्म PDF के रूप में सेव किया गया!\nफाइल नाम: ${filename}`
        : `Form saved as PDF!\nFilename: ${filename}`
      );
    } catch (error) {
      console.error('Error saving form as PDF:', error);
      alert(language === 'hindi' ? 'PDF सेव करने में त्रुटि' : 'Error saving PDF');
    }
  };

  const downloadForm = () => {
    try {
      // Generate and download PDF
      const pdf = pdfGenerator.current.generateFormPDF(selectedForm, extractedData, language);
      const filename = `${selectedForm}_form_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(filename);
      
      alert(language === 'hindi' 
        ? `PDF डाउनलोड शुरू हो गया!\nफाइल नाम: ${filename}`
        : `PDF download started!\nFilename: ${filename}`
      );
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert(language === 'hindi' ? 'PDF डाउनलोड करने में त्रुटि' : 'Error downloading PDF');
    }
  };

  const submitToGovernmentPortal = async () => {
    try {
      // Check if form has minimum required data
      const requiredFields = formFields[selectedForm].filter(field => field.required);
      const missingFields = requiredFields.filter(field => !extractedData[field.key]);
      
      if (missingFields.length > 0) {
        const missingFieldNames = missingFields.map(field => field.label).join(', ');
        alert(language === 'hindi' 
          ? `कृपया आवश्यक फील्ड भरें: ${missingFieldNames}`
          : `Please fill required fields: ${missingFieldNames}`
        );
        return;
      }
      
      // Submit to government portal
      const result = await portalIntegrator.current.submitToGovernmentPortal(selectedForm, extractedData, language);
      
      if (result.success) {
        alert(language === 'hindi' 
          ? '✅ सरकारी पोर्टल खोला जा रहा है...\n\nकृपया फॉर्म की समीक्षा करें और सबमिट बटन दबाएं।'
          : '✅ Government portal opening...\n\nPlease review the form and click Submit button.'
        );
      }
    } catch (error) {
      console.error('Error submitting to government portal:', error);
      alert(language === 'hindi' 
        ? 'सरकारी पोर्टल में सबमिट करने में त्रुटि'
        : 'Error submitting to government portal'
      );
    }
  };

  const getCurrentFields = () => formFields[selectedForm] || [];

  return (
    <div className="auto-form-overlay">
      <div className="auto-form-container">
        {/* Header */}
        <div className="auto-form-header">
          <h1 className={getCurrentLanguageClass()}>
            {language === 'hindi' ? '📝 स्वचालित फॉर्म भरना' : '📝 Auto Form Filler'}
          </h1>
          <button className="close-auto-form" onClick={onClose}>✕</button>
        </div>

        {/* Form Type Selector */}
        <div className="form-type-selector">
          {Object.entries(formTypes).map(([key, form]) => (
            <button
              key={key}
              className={`form-type-btn ${selectedForm === key ? 'active' : ''}`}
              onClick={() => setSelectedForm(key)}
              style={{ '--form-color': form.color }}
            >
              <span className="form-icon">{form.icon}</span>
              <div className="form-info">
                <h3>{form.name}</h3>
                <p>{form.description}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="form-progress">
          <div className="progress-header">
            <span className={getCurrentLanguageClass()}>
              {language === 'hindi' ? 'फॉर्म प्रगति' : 'Form Progress'}
            </span>
            <span className="progress-percentage">{Math.round(formProgress)}%</span>
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ 
                width: `${formProgress}%`,
                backgroundColor: formTypes[selectedForm].color 
              }}
            />
          </div>
          {formProgress >= 70 && (
            <div className="progress-status ready">
              ✅ {language === 'hindi' ? 'सरकारी पोर्टल के लिए तैयार' : 'Ready for Government Portal'}
            </div>
          )}
          {formProgress < 70 && formProgress > 0 && (
            <div className="progress-status pending">
              ⏳ {language === 'hindi' 
                ? `सबमिट करने के लिए ${70 - Math.round(formProgress)}% और भरें`
                : `Fill ${70 - Math.round(formProgress)}% more to submit`
              }
            </div>
          )}
        </div>

        {/* Voice Input Section */}
        <div className="voice-input-section">
          <div className="voice-controls">
            <motion.button
              className={`voice-btn ${isListening ? 'listening' : ''}`}
              onClick={isListening ? stopVoiceRecognition : startVoiceRecognition}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              animate={isListening ? {
                scale: [1, 1.1, 1],
                boxShadow: ['0 0 0 0 rgba(59, 130, 246, 0.7)', '0 0 0 20px rgba(59, 130, 246, 0)']
              } : {}}
              transition={{ duration: 1.5, repeat: isListening ? Infinity : 0 }}
            >
              {isListening ? <FaStop /> : <FaMicrophone />}
            </motion.button>
            
            <div className="voice-status">
              {isListening ? (
                <p className={getCurrentLanguageClass()}>
                  {language === 'hindi' 
                    ? '🎤 सुन रहा है... फॉर्म की जानकारी बोलें'
                    : '🎤 Listening... Speak the form details'
                  }
                </p>
              ) : (
                <p className={getCurrentLanguageClass()}>
                  {language === 'hindi' 
                    ? 'माइक दबाएं और फॉर्म की जानकारी बोलें'
                    : 'Press mic and speak form details'
                  }
                </p>
              )}
              
              {isProcessing && (
                <div className="processing-indicator">
                  <div className="processing-spinner"></div>
                  <span>
                    {language === 'hindi' ? 'डेटा निकाल रहे हैं...' : 'Extracting data...'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {voiceInput && (
            <div className="voice-transcript">
              <h4>{language === 'hindi' ? 'आवाज़ से पकड़ा गया:' : 'Voice Input Captured:'}</h4>
              <p>"{voiceInput}"</p>
            </div>
          )}
        </div>

        {/* Form Fields */}
        <div className="form-fields-section">
          <h3 className={getCurrentLanguageClass()}>
            {formTypes[selectedForm].name} - {language === 'hindi' ? 'फॉर्म फील्ड' : 'Form Fields'}
          </h3>
          
          <div className="form-fields-grid">
            {getCurrentFields().map(field => (
              <div key={field.key} className={`form-field ${completedFields.has(field.key) ? 'completed' : ''}`}>
                <label className={getCurrentLanguageClass()}>
                  {field.label}
                  {field.required && <span className="required">*</span>}
                  {completedFields.has(field.key) && <FaCheck className="completed-icon" />}
                </label>
                
                {field.type === 'select' ? (
                  <select
                    value={extractedData[field.key] || ''}
                    onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  >
                    <option value="">
                      {language === 'hindi' ? 'चुनें' : 'Select'}
                    </option>
                    {field.options?.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    value={extractedData[field.key] || ''}
                    onChange={(e) => handleFieldChange(field.key, e.target.value)}
                    placeholder={language === 'hindi' ? 'यहाँ टाइप करें...' : 'Type here...'}
                    rows={3}
                  />
                ) : (
                  <input
                    type={field.type}
                    value={extractedData[field.key] || ''}
                    onChange={(e) => handleFieldChange(field.key, e.target.value)}
                    placeholder={language === 'hindi' ? 'यहाँ टाइप करें...' : 'Type here...'}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="form-actions">
          <button className="action-btn save-btn" onClick={saveForm}>
            <FaFilePdf />
            {language === 'hindi' ? 'PDF सेव करें' : 'Save as PDF'}
          </button>
          
          <button className="action-btn download-btn" onClick={downloadForm}>
            <FaDownload />
            {language === 'hindi' ? 'PDF डाउनलोड करें' : 'Download PDF'}
          </button>
          
          <button 
            className="action-btn upload-btn" 
            onClick={submitToGovernmentPortal}
            disabled={formProgress < 70} // Require at least 70% completion
          >
            <FaGlobe />
            {language === 'hindi' ? 'सरकारी पोर्टल में सबमिट करें' : 'Submit to Gov Portal'}
          </button>
        </div>

        {/* Sample Voice Instructions */}
        <div className="voice-instructions">
          <h4 className={getCurrentLanguageClass()}>
            {language === 'hindi' ? '📢 नमूना आवाज़ निर्देश:' : '📢 Sample Voice Instructions:'}
          </h4>
          <div className="instruction-examples">
            {selectedForm === 'mcts' && (
              <div className="example">
                <p>
                  {language === 'hindi' 
                    ? '"माता का नाम सुनीता है, उम्र 24 साल, 7 महीने की गर्भवती है, पति का नाम राज है, गांव बेलगांव, फोन नंबर 9876543210"'
                    : '"Mother\'s name is Sunita, age 24 years, 7 months pregnant, husband name Raj, village Belgaum, phone number 9876543210"'
                  }
                </p>
              </div>
            )}
            {selectedForm === 'jsy' && (
              <div className="example">
                <p>
                  {language === 'hindi'
                    ? '"सुनीता का प्रसव हुआ है, लड़का हुआ है, वजन 3.2 किलो, सरकारी अस्पताल में प्रसव"'
                    : '"Sunita delivered, baby boy born, weight 3.2 kg, delivery at government hospital"'
                  }
                </p>
              </div>
            )}
            {selectedForm === 'rch' && (
              <div className="example">
                <p>
                  {language === 'hindi'
                    ? '"मरीज का नाम रमेश, उम्र 35 साल, बुखार और खांसी की समस्या"'
                    : '"Patient name Ramesh, age 35 years, suffering from fever and cough"'
                  }
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutoFormFiller;