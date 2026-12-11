import React, { createContext, useContext } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Translation dictionary
const translations = {
  // Navigation
  dashboard: {
    english: 'Dashboard',
    hindi: 'डैशबोर्ड',
    bilingual: 'Dashboard / डैशबोर्ड'
  },
  record: {
    english: 'Record Audio',
    hindi: 'ऑडियो रिकॉर्ड करें',
    bilingual: 'Record Audio / ऑडियो रिकॉर्ड करें'
  },
  records: {
    english: 'View Records',
    hindi: 'रिकॉर्ड देखें',
    bilingual: 'View Records / रिकॉर्ड देखें'
  },
  help: {
    english: 'Help',
    hindi: 'सहायता',
    bilingual: 'Help / सहायता'
  },
  
  // Common
  welcome: {
    english: 'Welcome',
    hindi: 'स्वागत है',
    bilingual: 'Welcome / स्वागत है'
  },
  language: {
    english: 'Language',
    hindi: 'भाषा',
    bilingual: 'Language / भाषा'
  },
  loading: {
    english: 'Loading...',
    hindi: 'लोड हो रहा है...',
    bilingual: 'Loading... / लोड हो रहा है...'
  },
  save: {
    english: 'Save',
    hindi: 'सेव करें',
    bilingual: 'Save / सेव करें'
  },
  cancel: {
    english: 'Cancel',
    hindi: 'रद्द करें',
    bilingual: 'Cancel / रद्द करें'
  },
  
  // Form Types
  patient_visit: {
    english: 'Patient Visit',
    hindi: 'मरीज़ की जांच',
    bilingual: 'Patient Visit / मरीज़ की जांच'
  },
  anc_visit: {
    english: 'ANC Visit',
    hindi: 'ANC विज़िट',
    bilingual: 'ANC Visit / ANC विज़िट'
  },
  immunization: {
    english: 'Child Immunization',
    hindi: 'बच्चों का टीकाकरण',
    bilingual: 'Child Immunization / बच्चों का टीकाकरण'
  },
  tb_followup: {
    english: 'TB Follow-up',
    hindi: 'टीबी फॉलो-अप',
    bilingual: 'TB Follow-up / टीबी फॉलो-अप'
  },
  village_survey: {
    english: 'Village Survey',
    hindi: 'गांव सर्वेक्षण',
    bilingual: 'Village Survey / गांव सर्वेक्षण'
  },
  medicine_distribution: {
    english: 'Medicine Distribution',
    hindi: 'दवा वितरण',
    bilingual: 'Medicine Distribution / दवा वितरण'
  },
  
  // Recording
  start_recording: {
    english: 'Start Recording',
    hindi: 'रिकॉर्डिंग शुरू करें',
    bilingual: 'Start Recording / रिकॉर्डिंग शुरू करें'
  },
  stop_recording: {
    english: 'Stop Recording',
    hindi: 'रिकॉर्डिंग बंद करें',
    bilingual: 'Stop Recording / रिकॉर्डिंग बंद करें'
  },
  recording: {
    english: 'Recording...',
    hindi: 'रिकॉर्ड हो रहा है...',
    bilingual: 'Recording... / रिकॉर्ड हो रहा है...'
  },
  process_audio: {
    english: 'Process Audio',
    hindi: 'ऑडियो प्रोसेस करें',
    bilingual: 'Process Audio / ऑडियो प्रोसेस करें'
  },
  
  // Medical Terms
  patient_name: {
    english: 'Patient Name',
    hindi: 'मरीज़ का नाम',
    bilingual: 'Patient Name / मरीज़ का नाम'
  },
  age: {
    english: 'Age',
    hindi: 'उम्र',
    bilingual: 'Age / उम्र'
  },
  gender: {
    english: 'Gender',
    hindi: 'लिंग',
    bilingual: 'Gender / लिंग'
  },
  symptoms: {
    english: 'Symptoms',
    hindi: 'लक्षण',
    bilingual: 'Symptoms / लक्षण'
  },
  diagnosis: {
    english: 'Diagnosis',
    hindi: 'निदान',
    bilingual: 'Diagnosis / निदान'
  },
  treatment: {
    english: 'Treatment',
    hindi: 'इलाज',
    bilingual: 'Treatment / इलाज'
  },
  medicines: {
    english: 'Medicines',
    hindi: 'दवाएं',
    bilingual: 'Medicines / दवाएं'
  },
  
  // App Title
  app_title: {
    english: 'ASHA Digital Assistant',
    hindi: 'आशा डिजिटल सहायक',
    bilingual: 'ASHA Digital Assistant / आशा डिजिटल सहायक'
  },
  app_subtitle: {
    english: 'Voice-to-Form Medical Records',
    hindi: 'आवाज़ से मेडिकल रिकॉर्ड',
    bilingual: 'Voice-to-Form Medical Records / आवाज़ से मेडिकल रिकॉर्ड'
  }
};

const LanguageProvider = ({ children, language }) => {
  const t = (key) => {
    return translations[key]?.[language] || translations[key]?.english || key;
  };

  const getCurrentLanguageClass = () => {
    return language === 'hindi' || language === 'bilingual' ? 'hindi-text' : '';
  };

  return (
    <LanguageContext.Provider value={{ language, t, getCurrentLanguageClass }}>
      {children}
    </LanguageContext.Provider>
  );
};

export default LanguageProvider;