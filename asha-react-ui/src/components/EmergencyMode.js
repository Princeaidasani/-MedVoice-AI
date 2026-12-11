import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPhoneAlt, FaMapMarkerAlt, FaMicrophone, FaStop, FaExclamationTriangle, FaAmbulance, FaUserMd } from 'react-icons/fa';
import { useLanguage } from './LanguageProvider';
import './EmergencyMode.css';

const EmergencyMode = ({ language, onClose }) => {
  const { getCurrentLanguageClass } = useLanguage();
  const [isListening, setIsListening] = useState(false);
  const [emergencyLevel, setEmergencyLevel] = useState(null);
  const [symptoms, setSymptoms] = useState('');
  const [location, setLocation] = useState(null);
  const [isCallingHelp, setIsCallingHelp] = useState(false);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Start voice recognition immediately when emergency mode opens
    startVoiceRecognition();
    
    // Get user location
    getCurrentLocation();
    
    // Load emergency contacts
    loadEmergencyContacts();
    
    // Cleanup on unmount
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const loadEmergencyContacts = () => {
    // In real implementation, these would come from settings/database
    const contacts = [
      {
        id: 1,
        name: language === 'hindi' ? 'नजदीकी PHC' : 'Nearest PHC',
        number: '+91-1234567890',
        type: 'phc',
        priority: 1
      },
      {
        id: 2,
        name: language === 'hindi' ? 'राष्ट्रीय एम्बुलेंस' : 'National Ambulance',
        number: '102',
        type: 'ambulance',
        priority: 2
      },
      {
        id: 3,
        name: language === 'hindi' ? 'स्वास्थ्य हेल्पलाइन' : 'Health Helpline',
        number: '104',
        type: 'helpline',
        priority: 3
      }
    ];
    setEmergencyContacts(contacts);
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          setLocation({ error: 'Location unavailable' });
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  };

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
          setSymptoms(prev => prev + ' ' + finalTranscript);
          analyzeEmergencyLevel(finalTranscript);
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

  const analyzeEmergencyLevel = (transcript) => {
    const text = transcript.toLowerCase();
    
    // Critical emergency keywords
    const criticalKeywords = [
      'bleeding', 'blood', 'unconscious', 'not breathing', 'heart attack', 'stroke',
      'खून', 'बेहोश', 'सांस नहीं', 'दिल का दौरा', 'रक्तस्राव'
    ];
    
    // High emergency keywords
    const highKeywords = [
      'severe pain', 'convulsion', 'seizure', 'fever high', 'difficulty breathing',
      'बहुत दर्द', 'दौरा', 'तेज बुखार', 'सांस में तकलीफ'
    ];
    
    // Medium emergency keywords
    const mediumKeywords = [
      'pain', 'fever', 'vomiting', 'diarrhea',
      'दर्द', 'बुखार', 'उल्टी', 'दस्त'
    ];

    if (criticalKeywords.some(keyword => text.includes(keyword))) {
      setEmergencyLevel('critical');
    } else if (highKeywords.some(keyword => text.includes(keyword))) {
      setEmergencyLevel('high');
    } else if (mediumKeywords.some(keyword => text.includes(keyword))) {
      setEmergencyLevel('medium');
    }
  };

  const callEmergencyContact = async (contact) => {
    setIsCallingHelp(true);
    
    // Create emergency message
    const emergencyMessage = {
      timestamp: new Date().toISOString(),
      location: location,
      symptoms: symptoms,
      emergencyLevel: emergencyLevel,
      ashaWorker: 'ASHA Worker', // Would come from user profile
      contactType: contact.type
    };

    try {
      // In real implementation, this would:
      // 1. Send SMS with location and symptoms
      // 2. Make automated call
      // 3. Send data to emergency services
      
      console.log('Emergency call initiated:', emergencyMessage);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // For demo, we'll show success message
      alert(`${language === 'hindi' ? 'आपातकालीन संदेश भेजा गया' : 'Emergency message sent'}: ${contact.name} (${contact.number})`);
      
    } catch (error) {
      console.error('Error calling emergency contact:', error);
      alert(language === 'hindi' ? 'कॉल करने में त्रुटि' : 'Error making emergency call');
    } finally {
      setIsCallingHelp(false);
    }
  };

  const getEmergencyLevelColor = () => {
    switch (emergencyLevel) {
      case 'critical': return '#dc2626';
      case 'high': return '#f59e0b';
      case 'medium': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  const getEmergencyLevelText = () => {
    switch (emergencyLevel) {
      case 'critical': return language === 'hindi' ? '🔴 अत्यधिक गंभीर' : '🔴 CRITICAL';
      case 'high': return language === 'hindi' ? '🟡 गंभीर' : '🟡 HIGH';
      case 'medium': return language === 'hindi' ? '🟢 मध्यम' : '🟢 MEDIUM';
      default: return language === 'hindi' ? '⚪ विश्लेषण चल रहा है' : '⚪ ANALYZING';
    }
  };

  return (
    <AnimatePresence>
      <motion.div 
        className="emergency-mode-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div 
          className="emergency-mode-container"
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 50 }}
        >
          {/* Emergency Header */}
          <div className="emergency-header">
            <div className="emergency-title">
              <FaExclamationTriangle className="emergency-icon-main" />
              <h1 className={getCurrentLanguageClass()}>
                {language === 'hindi' ? '🚨 आपातकालीन मोड' : '🚨 EMERGENCY MODE'}
              </h1>
            </div>
            <button className="close-emergency" onClick={onClose}>✕</button>
          </div>

          {/* Emergency Level Indicator */}
          {emergencyLevel && (
            <motion.div 
              className="emergency-level"
              style={{ backgroundColor: getEmergencyLevelColor() }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="emergency-level-text">
                {getEmergencyLevelText()}
              </span>
            </motion.div>
          )}

          {/* Voice Recording Section */}
          <div className="emergency-voice-section">
            <h2 className={getCurrentLanguageClass()}>
              {language === 'hindi' ? '🎤 लक्षण बताएं' : '🎤 Describe Symptoms'}
            </h2>
            
            <div className={`voice-recorder-emergency ${isListening ? 'listening' : ''}`}>
              <motion.button
                className="emergency-mic-btn"
                onClick={isListening ? stopVoiceRecognition : startVoiceRecognition}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                animate={isListening ? { 
                  boxShadow: ['0 0 0 0 rgba(239, 68, 68, 0.7)', '0 0 0 20px rgba(239, 68, 68, 0)'],
                  scale: [1, 1.1, 1]
                } : {}}
                transition={{ duration: 1.5, repeat: isListening ? Infinity : 0 }}
              >
                {isListening ? <FaStop /> : <FaMicrophone />}
              </motion.button>
              
              <p className="voice-status">
                {isListening 
                  ? (language === 'hindi' ? 'सुन रहा है...' : 'Listening...') 
                  : (language === 'hindi' ? 'माइक दबाएं और बोलें' : 'Press mic and speak')
                }
              </p>
            </div>

            {symptoms && (
              <div className="symptoms-display">
                <h3>{language === 'hindi' ? 'पकड़े गए लक्षण:' : 'Captured Symptoms:'}</h3>
                <p>{symptoms}</p>
              </div>
            )}
          </div>

          {/* Location Section */}
          <div className="emergency-location">
            <h3>
              <FaMapMarkerAlt />
              {language === 'hindi' ? 'स्थान की जानकारी' : 'Location Information'}
            </h3>
            {location ? (
              location.error ? (
                <p className="location-error">{location.error}</p>
              ) : (
                <div className="location-info">
                  <p>Lat: {location.latitude?.toFixed(6)}</p>
                  <p>Lng: {location.longitude?.toFixed(6)}</p>
                  <p className="accuracy">Accuracy: ±{location.accuracy}m</p>
                </div>
              )
            ) : (
              <p>{language === 'hindi' ? 'स्थान प्राप्त कर रहे हैं...' : 'Getting location...'}</p>
            )}
          </div>

          {/* Emergency Contacts */}
          <div 
            className="emergency-contacts"
            style={{
              padding: '20px',
              background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              borderRadius: '15px',
              margin: '15px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
              borderBottom: '2px solid #1d4ed8'
            }}
          >
            <h3 
              className={getCurrentLanguageClass()}
              style={{
                margin: '0 0 20px 0',
                color: '#ffffff',
                fontSize: '1.2rem',
                textAlign: 'center',
                textShadow: '2px 2px 4px rgba(0, 0, 0, 0.9)',
                fontWeight: '700',
                background: 'rgba(0, 0, 0, 0.4)',
                padding: '10px 20px',
                borderRadius: '10px',
                display: 'inline-block',
                width: 'auto',
                marginLeft: 'auto',
                marginRight: 'auto'
              }}
            >
              {language === 'hindi' ? '� आपातकालीन संपर्क' : '� Emergency Contacts'}
            </h3>
            
            <div className="contacts-grid">
              {emergencyContacts.map(contact => (
                <motion.button
                  key={contact.id}
                  className={`emergency-contact-btn ${contact.type}`}
                  onClick={() => callEmergencyContact(contact)}
                  disabled={isCallingHelp}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="contact-icon">
                    {contact.type === 'ambulance' && <FaAmbulance />}
                    {contact.type === 'phc' && <FaUserMd />}
                    {contact.type === 'helpline' && <FaPhoneAlt />}
                  </div>
                  <div className="contact-info">
                    <span className="contact-name">{contact.name}</span>
                    <span className="contact-number">{contact.number}</span>
                  </div>
                  {isCallingHelp && <div className="calling-indicator">📞</div>}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="emergency-actions">
            <motion.button 
              className="emergency-action-btn send-location"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {language === 'hindi' ? '📍 स्थान भेजें' : '📍 Send Location'}
            </motion.button>
            
            <motion.button 
              className="emergency-action-btn call-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {language === 'hindi' ? '📢 सभी को कॉल करें' : '📢 Call All Contacts'}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default EmergencyMode;