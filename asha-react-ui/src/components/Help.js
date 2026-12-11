import React, { useState } from 'react';
import { FaQuestionCircle, FaMicrophone, FaFileAlt, FaCog, FaPhone, FaEnvelope } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useLanguage } from './LanguageProvider';
import './Help.css';

const Help = ({ language }) => {
  const { t, getCurrentLanguageClass } = useLanguage();
  const [activeSection, setActiveSection] = useState('getting-started');

  const helpSections = [
    {
      id: 'getting-started',
      title: language === 'hindi' ? 'शुरुआत कैसे करें' : 'Getting Started',
      icon: FaQuestionCircle,
      content: {
        english: [
          {
            title: 'Welcome to ASHA Digital Assistant',
            content: 'This application helps you convert voice recordings into digital medical records. Follow these steps to get started.'
          },
          {
            title: 'Step 1: Select Language',
            content: 'Choose your preferred language from the top-right corner. You can select English, Hindi, or Both languages.'
          },
          {
            title: 'Step 2: Choose Form Type',
            content: 'Select the appropriate medical form type based on the patient visit (Patient Visit, ANC, Immunization, etc.).'
          },
          {
            title: 'Step 3: Record Audio',
            content: 'Click the record button and speak clearly about the patient details. The app will automatically convert your speech to text.'
          },
          {
            title: 'Step 4: Review & Save',
            content: 'Review the generated medical record and save it to the database for future reference.'
          }
        ],
        hindi: [
          {
            title: 'आशा डिजिटल सहायक में आपका स्वागत है',
            content: 'यह एप्लिकेशन आपकी आवाज़ की रिकॉर्डिंग को डिजिटल मेडिकल रिकॉर्ड में बदलने में मदद करता है। शुरुआत करने के लिए इन चरणों का पालन करें।'
          },
          {
            title: 'चरण 1: भाषा चुनें',
            content: 'ऊपरी-दाएं कोने से अपनी पसंदीदा भाषा चुनें। आप अंग्रेजी, हिंदी, या दोनों भाषाएं चुन सकते हैं।'
          },
          {
            title: 'चरण 2: फॉर्म प्रकार चुनें',
            content: 'मरीज़ की विज़िट के आधार पर उपयुक्त मेडिकल फॉर्म प्रकार चुनें (मरीज़ विज़िट, ANC, टीकाकरण, आदि)।'
          },
          {
            title: 'चरण 3: ऑडियो रिकॉर्ड करें',
            content: 'रिकॉर्ड बटन पर क्लिक करें और मरीज़ के विवरण के बारे में स्पष्ट रूप से बोलें। ऐप आपकी आवाज़ को टेक्स्ट में बदल देगा।'
          },
          {
            title: 'चरण 4: समीक्षा करें और सेव करें',
            content: 'बनाए गए मेडिकल रिकॉर्ड की समीक्षा करें और भविष्य के संदर्भ के लिए इसे डेटाबेस में सेव करें।'
          }
        ]
      }
    },
    {
      id: 'recording-tips',
      title: language === 'hindi' ? 'रिकॉर्डिंग टिप्स' : 'Recording Tips',
      icon: FaMicrophone,
      content: {
        english: [
          {
            title: 'Speak Clearly',
            content: 'Speak in a clear, normal pace. Avoid speaking too fast or too slow for better accuracy.'
          },
          {
            title: 'Minimize Background Noise',
            content: 'Record in a quiet environment. Background noise can affect the transcription quality.'
          },
          {
            title: 'Use Proper Medical Terms',
            content: 'Use standard medical terminology when describing symptoms, treatments, and medications.'
          },
          {
            title: 'Include Patient Details',
            content: 'Always mention patient name, age, gender, and primary complaints clearly.'
          },
          {
            title: 'Follow a Structure',
            content: 'Follow a consistent structure: Patient info → Symptoms → Examination → Treatment → Follow-up.'
          }
        ],
        hindi: [
          {
            title: 'स्पष्ट रूप से बोलें',
            content: 'स्पष्ट, सामान्य गति से बोलें। बेहतर सटीकता के लिए बहुत तेज़ या बहुत धीमे बोलने से बचें।'
          },
          {
            title: 'पृष्ठभूमि शोर कम करें',
            content: 'शांत वातावरण में रिकॉर्ड करें। पृष्ठभूमि का शोर ट्रांसक्रिप्शन की गुणवत्ता को प्रभावित कर सकता है।'
          },
          {
            title: 'उचित मेडिकल शब्दों का उपयोग करें',
            content: 'लक्षण, इलाज और दवाओं का वर्णन करते समय मानक मेडिकल शब्दावली का उपयोग करें।'
          },
          {
            title: 'मरीज़ का विवरण शामिल करें',
            content: 'हमेशा मरीज़ का नाम, उम्र, लिंग और मुख्य शिकायतों का स्पष्ट रूप से उल्लेख करें।'
          },
          {
            title: 'एक संरचना का पालन करें',
            content: 'एक निरंतर संरचना का पालन करें: मरीज़ की जानकारी → लक्षण → जांच → इलाज → फॉलो-अप।'
          }
        ]
      }
    },
    {
      id: 'form-types',
      title: language === 'hindi' ? 'फॉर्म प्रकार' : 'Form Types',
      icon: FaFileAlt,
      content: {
        english: [
          {
            title: 'Patient Visit Record',
            content: 'Use for general patient consultations, illness visits, and routine check-ups. Include symptoms, vital signs, diagnosis, and treatment.'
          },
          {
            title: 'ANC (Antenatal Care) Visit',
            content: 'For pregnant women visits. Include pregnancy week, weight, blood pressure, hemoglobin levels, and any complications.'
          },
          {
            title: 'Child Immunization',
            content: 'For vaccination records. Mention child\'s age, vaccines given, weight, any side effects, and next vaccination schedule.'
          },
          {
            title: 'TB Follow-up',
            content: 'For tuberculosis treatment monitoring. Include treatment month, DOTS compliance, symptom improvement, and side effects.'
          },
          {
            title: 'Village Health Survey',
            content: 'For community health assessments. Include households surveyed, population data, health issues, and environmental concerns.'
          },
          {
            title: 'Medicine Distribution',
            content: 'For tracking medicine distribution. Include beneficiaries count, medicines distributed, stock status, and additional needs.'
          }
        ],
        hindi: [
          {
            title: 'मरीज़ विज़िट रिकॉर्ड',
            content: 'सामान्य मरीज़ परामर्श, बीमारी की विज़िट और नियमित जांच के लिए उपयोग करें। लक्षण, महत्वपूर्ण संकेत, निदान और इलाज शामिल करें।'
          },
          {
            title: 'ANC (प्रसवपूर्व देखभाल) विज़िट',
            content: 'गर्भवती महिलाओं की विज़िट के लिए। गर्भावस्था सप्ताह, वजन, ब्लड प्रेशर, हीमोग्लोबिन स्तर और कोई जटिलताएं शामिल करें।'
          },
          {
            title: 'बाल टीकाकरण',
            content: 'टीकाकरण रिकॉर्ड के लिए। बच्चे की उम्र, दिए गए टीके, वजन, कोई साइड इफेक्ट और अगला टीकाकरण शेड्यूल बताएं।'
          },
          {
            title: 'टीबी फॉलो-अप',
            content: 'तपेदिक उपचार निगरानी के लिए। उपचार महीना, DOTS अनुपालन, लक्षण सुधार और साइड इफेक्ट शामिल करें।'
          },
          {
            title: 'गांव स्वास्थ्य सर्वेक्षण',
            content: 'सामुदायिक स्वास्थ्य मूल्यांकन के लिए। सर्वेक्षण किए गए घर, जनसंख्या डेटा, स्वास्थ्य समस्याएं और पर्यावरणीय चिंताएं शामिल करें।'
          },
          {
            title: 'दवा वितरण',
            content: 'दवा वितरण ट्रैकिंग के लिए। लाभार्थियों की संख्या, वितरित दवाएं, स्टॉक स्थिति और अतिरिक्त आवश्यकताएं शामिल करें।'
          }
        ]
      }
    },
    {
      id: 'troubleshooting',
      title: language === 'hindi' ? 'समस्या निवारण' : 'Troubleshooting',
      icon: FaCog,
      content: {
        english: [
          {
            title: 'Audio Not Recording',
            content: 'Check microphone permissions in browser settings. Ensure microphone is not being used by other applications.'
          },
          {
            title: 'Poor Transcription Quality',
            content: 'Speak more clearly, reduce background noise, and ensure stable internet connection for better AI processing.'
          },
          {
            title: 'Records Not Saving',
            content: 'Check internet connection. If offline, records are saved locally and will sync when connection is restored.'
          },
          {
            title: 'Language Issues',
            content: 'Ensure you have selected the correct language before recording. Mixed languages may affect accuracy.'
          },
          {
            title: 'App Performance',
            content: 'Clear browser cache if the app is slow. For mobile devices, ensure sufficient storage space.'
          }
        ],
        hindi: [
          {
            title: 'ऑडियो रिकॉर्ड नहीं हो रहा',
            content: 'ब्राउज़र सेटिंग्स में माइक्रोफोन अनुमतियां जांचें। सुनिश्चित करें कि माइक्रोफोन अन्य एप्लिकेशन द्वारा उपयोग नहीं किया जा रहा।'
          },
          {
            title: 'खराब ट्रांसक्रिप्शन गुणवत्ता',
            content: 'अधिक स्पष्ट रूप से बोलें, पृष्ठभूमि शोर कम करें, और बेहतर AI प्रसंस्करण के लिए स्थिर इंटरनेट कनेक्शन सुनिश्चित करें।'
          },
          {
            title: 'रिकॉर्ड सेव नहीं हो रहे',
            content: 'इंटरनेट कनेक्शन जांचें। यदि ऑफलाइन हैं, तो रिकॉर्ड स्थानीय रूप से सेव होते हैं और कनेक्शन बहाल होने पर सिंक होंगे।'
          },
          {
            title: 'भाषा की समस्याएं',
            content: 'रिकॉर्डिंग से पहले सही भाषा चुनना सुनिश्चित करें। मिश्रित भाषाएं सटीकता को प्रभावित कर सकती हैं।'
          },
          {
            title: 'ऐप प्रदर्शन',
            content: 'यदि ऐप धीमा है तो ब्राउज़र कैश साफ़ करें। मोबाइल डिवाइस के लिए, पर्याप्त स्टोरेज स्पेस सुनिश्चित करें।'
          }
        ]
      }
    }
  ];

  const contactInfo = [
    {
      type: 'phone',
      icon: FaPhone,
      label: language === 'hindi' ? 'फोन सहायता' : 'Phone Support',
      value: '+91-1800-XXX-XXXX',
      description: language === 'hindi' ? 'सोमवार से शुक्रवार, 9 AM - 6 PM' : 'Monday to Friday, 9 AM - 6 PM'
    },
    {
      type: 'email',
      icon: FaEnvelope,
      label: language === 'hindi' ? 'ईमेल सहायता' : 'Email Support',
      value: 'support@asha-digital.gov.in',
      description: language === 'hindi' ? '24 घंटे के भीतर उत्तर' : 'Response within 24 hours'
    }
  ];

  const currentSection = helpSections.find(section => section.id === activeSection);

  return (
    <div className="help-page fade-in">
      <div className="help-header">
        <h2 className={`heading-2 ${getCurrentLanguageClass()}`}>
          ❓ {language === 'hindi' ? 'सहायता केंद्र' : 'Help Center'}
        </h2>
        <p className="help-subtitle">
          {language === 'hindi' 
            ? 'आशा डिजिटल सहायक का उपयोग करने के लिए सभी जानकारी यहाँ मिलेगी'
            : 'Everything you need to know about using ASHA Digital Assistant'
          }
        </p>
      </div>

      <div className="help-content">
        {/* Sidebar Navigation */}
        <div className="help-sidebar">
          <div className="sidebar-header">
            <h3 className={`sidebar-title ${getCurrentLanguageClass()}`}>
              {language === 'hindi' ? 'विषय' : 'Topics'}
            </h3>
          </div>
          
          <nav className="help-nav">
            {helpSections.map((section) => {
              const IconComponent = section.icon;
              return (
                <button
                  key={section.id}
                  className={`nav-item ${activeSection === section.id ? 'active' : ''}`}
                  onClick={() => setActiveSection(section.id)}
                >
                  <IconComponent className="nav-icon" />
                  <span className={getCurrentLanguageClass()}>{section.title}</span>
                </button>
              );
            })}
          </nav>

          {/* Contact Info */}
          <div className="contact-section">
            <h4 className={`contact-title ${getCurrentLanguageClass()}`}>
              {language === 'hindi' ? 'अभी भी सहायता चाहिए?' : 'Still Need Help?'}
            </h4>
            
            {contactInfo.map((contact, index) => {
              const IconComponent = contact.icon;
              return (
                <div key={index} className="contact-item">
                  <div className="contact-header">
                    <IconComponent className="contact-icon" />
                    <span className={`contact-label ${getCurrentLanguageClass()}`}>
                      {contact.label}
                    </span>
                  </div>
                  <div className="contact-value">{contact.value}</div>
                  <div className="contact-description">{contact.description}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="help-main">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="help-section"
          >
            <div className="section-header">
              <h2 className={`section-title ${getCurrentLanguageClass()}`}>
                {currentSection.title}
              </h2>
            </div>

            <div className="section-content">
              {currentSection.content[language === 'hindi' ? 'hindi' : 'english'].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="content-item"
                >
                  <h3 className={`item-title ${getCurrentLanguageClass()}`}>
                    {item.title}
                  </h3>
                  <p className="item-content">
                    {item.content}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="quick-links">
        <h3 className={`quick-links-title ${getCurrentLanguageClass()}`}>
          ⚡ {language === 'hindi' ? 'त्वरित लिंक' : 'Quick Links'}
        </h3>
        
        <div className="links-grid">
          <a href="/record" className="quick-link">
            <FaMicrophone className="link-icon" />
            <span className={getCurrentLanguageClass()}>
              {language === 'hindi' ? 'नई रिकॉर्डिंग' : 'New Recording'}
            </span>
          </a>
          
          <a href="/records" className="quick-link">
            <FaFileAlt className="link-icon" />
            <span className={getCurrentLanguageClass()}>
              {language === 'hindi' ? 'रिकॉर्ड देखें' : 'View Records'}
            </span>
          </a>
          
          <a href="/" className="quick-link">
            <FaQuestionCircle className="link-icon" />
            <span className={getCurrentLanguageClass()}>
              {language === 'hindi' ? 'डैशबोर्ड' : 'Dashboard'}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Help;