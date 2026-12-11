import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaMicrophone, FaFileAlt, FaChartBar, FaUsers, FaClock, FaArrowUp, FaPhoneAlt, FaAmbulance, FaUserMd, FaFemale, FaChild, FaHospital, FaExclamationTriangle, FaCamera, FaEdit } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useLanguage } from './LanguageProvider';
import apiService from '../services/apiService';
import EmergencyMode from './EmergencyMode';
import MultimodalInput from './MultimodalInput';
import AutoFormFiller from './AutoFormFiller';
import './Dashboard.css';

const Dashboard = ({ language, currentUser }) => {
  const { getCurrentLanguageClass } = useLanguage();
  const [statistics, setStatistics] = useState(null);
  const [recentRecords, setRecentRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEmergencyMode, setShowEmergencyMode] = useState(false);
  const [showMultimodalInput, setShowMultimodalInput] = useState(false);
  const [showAutoFormFiller, setShowAutoFormFiller] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [stats, records] = await Promise.all([
        apiService.getStatistics(),
        apiService.getRecords()
      ]);
      
      setStatistics(stats);
      setRecentRecords(records.slice(0, 5)); // Latest 5 records
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (language === 'hindi') {
      if (hour < 12) return 'नमस्ते! आज आप क्या करना चाहेंगी?';
      if (hour < 17) return 'नमस्ते! आज आप क्या करना चाहेंगी?';
      return 'नमस्ते! आज आप क्या करना चाहेंगी?';
    }
    if (hour < 12) return 'नमस्ते! आज आप क्या करना चाहेंगी?';
    if (hour < 17) return 'Hello! What would you like to do today?';
    return 'Hello! What would you like to do today?';
  };

  const quickActions = [
    {
      title: language === 'hindi' ? '🚨 आपातकालीन मोड' : '🚨 Emergency Mode',
      description: language === 'hindi' ? 'मरीज़ की आपातकालीन स्थिति' : 'Patient emergency situation',
      icon: FaExclamationTriangle,
      action: () => setShowEmergencyMode(true),
      color: '#dc2626',
      gradient: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
      emergency: true
    },
    {
      title: language === 'hindi' ? '� स्वचालित फॉर्म भरना' : '📝 Auto Form Filler',
      description: language === 'hindi' ? 'MCTS, JSY, RCH फॉर्म' : 'MCTS, JSY, RCH Forms',
      icon: FaEdit,
      action: () => setShowAutoFormFiller(true),
      color: '#10b981',
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      autoform: true
    },
    {
      title: language === 'hindi' ? '�📸 मल्टीमोडल इनपुट' : '📸 Multimodal Input',
      description: language === 'hindi' ? 'फोटो + आवाज़ + दस्तावेज़' : 'Photo + Voice + Documents',
      icon: FaCamera,
      action: () => setShowMultimodalInput(true),
      color: '#3b82f6',
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
      multimodal: true
    },
    {
      title: language === 'hindi' ? 'रिपोर्ट देखें' : 'View Reports',
      description: language === 'hindi' ? 'सभी मेडिकल रिकॉर्ड' : 'All medical records',
      icon: FaFileAlt,
      link: '/records',
      color: '#4CAF50',
      gradient: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)'
    },
    {
      title: language === 'hindi' ? 'टीकाकरण' : 'Vaccination',
      description: language === 'hindi' ? 'टीकाकरण रिकॉर्ड' : 'Vaccination records',
      icon: FaUsers,
      link: '/record',
      color: '#FF9800',
      gradient: 'linear-gradient(135deg, #FF9800 0%, #F57C00 100%)'
    }
  ];

  if (loading) {
    return (
      <div className="dashboard loading-state">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p className={getCurrentLanguageClass()}>
            {language === 'hindi' ? 'लोड हो रहा है...' : 'Loading...'}
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="dashboard fade-in">
        <div className="loading-state">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>{language === 'hindi' ? 'डेटा लोड हो रहा है...' : 'Loading dashboard...'}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard fade-in">
      {/* Welcome Section */}
      <div className="welcome-section">
        <div className="welcome-content">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className={`welcome-title ${getCurrentLanguageClass()}`}>
              {getGreeting()}
            </h1>
            <p className="welcome-subtitle">
              {language === 'hindi' 
                ? 'आप समुदाय स्वास्थ्य कार्यकर्ता हैं। अपनी आवाज़ से काम करें।'
                : 'You are a community health worker. Work with your voice.'
              }
            </p>
            <p className="welcome-description">
              {language === 'hindi' 
                ? 'आपकी स्वास्थ्य सेवी। पारिवारिक पंजीकरण, टीकाकरण, स्वास्थ्य जांच, और रिपोर्ट प्रबंधन - सब कुछ आपकी आवाज़ से।'
                : 'Specially designed for ASHA workers. Family registration, vaccination, health checkups, and report management - all with your voice.'
              }
            </p>
            
            <Link to="/record" className="start-speaking-btn">
              <FaMicrophone />
              {language === 'hindi' ? 'बोलना शुरू करें' : 'Start Speaking'}
            </Link>
            
            <p className="help-text">
              {language === 'hindi' 
                ? 'माइक बटन दबाएं और अपनी बात बोलें। हम आपकी मदद के लिए तैयार हैं।'
                : 'Press the mic button and speak. We are ready to help you.'
              }
            </p>
          </motion.div>
          
          <div className="date-time">
            <span className="current-date">
              Date: {new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
            <span className="current-time">
              Time: {new Date().toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Emergency Contacts Section */}
      <motion.div 
        className="emergency-section"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="emergency-header">
          <FaPhoneAlt className="emergency-icon" />
          <h2 className={getCurrentLanguageClass()}>
            {language === 'hindi' ? '🚨 आपातकालीन संपर्क' : '🚨 Emergency Contacts'}
          </h2>
        </div>
        
        <div className="emergency-grid">
          <div className="emergency-card urgent">
            <div className="emergency-info">
              <span className="emergency-number">102</span>
              <span className="emergency-label">
                {language === 'hindi' ? 'राष्ट्रीय एम्बुलेंस' : 'National Ambulance'}
              </span>
            </div>
            <FaAmbulance className="emergency-icon-large" />
          </div>
          
          <div className="emergency-card health">
            <div className="emergency-info">
              <span className="emergency-number">104</span>
              <span className="emergency-label">
                {language === 'hindi' ? 'स्वास्थ्य हेल्पलाइन' : 'Health Helpline'}
              </span>
            </div>
            <FaUserMd className="emergency-icon-large" />
          </div>
          
          <div className="emergency-card women">
            <div className="emergency-info">
              <span className="emergency-number">181</span>
              <span className="emergency-label">
                {language === 'hindi' ? 'महिला हेल्पलाइन' : 'Women Helpline'}
              </span>
            </div>
            <FaFemale className="emergency-icon-large" />
          </div>
          
          <div className="emergency-card child">
            <div className="emergency-info">
              <span className="emergency-number">1098</span>
              <span className="emergency-label">
                {language === 'hindi' ? 'चाइल्डलाइन' : 'Childline'}
              </span>
            </div>
            <FaChild className="emergency-icon-large" />
          </div>
        </div>
        
        <div className="local-contacts">
          <h3 className={getCurrentLanguageClass()}>
            {language === 'hindi' ? '📍 स्थानीय संपर्क' : '📍 Local Contacts'}
          </h3>
          <div className="local-grid">
            <div className="local-contact">
              <FaHospital />
              <span>
                {language === 'hindi' ? 'नजदीकी PHC: [स्थानीय नंबर]' : 'Nearest PHC: [Local Number]'}
              </span>
            </div>
            <div className="local-contact">
              <FaUserMd />
              <span>
                {language === 'hindi' ? 'ANM संपर्क: [स्थानीय नंबर]' : 'ANM Contact: [Local Number]'}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2 className={`section-title ${getCurrentLanguageClass()}`}>
          {language === 'hindi' ? 'त्वरित कार्य / Quick Actions' : 'Quick Actions'}
        </h2>
        
        <div className="actions-grid">
          {quickActions.map((action, index) => {
            const IconComponent = action.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.3 }}
                whileHover={{ y: -5 }}
              >
                {action.emergency ? (
                  <div 
                    className="action-card emergency-card"
                    style={{ '--action-gradient': action.gradient }}
                    onClick={action.action}
                  >
                    <div className="action-icon emergency-icon">
                      <IconComponent />
                    </div>
                    <div className="action-content">
                      <h3 className={`action-title ${getCurrentLanguageClass()}`}>
                        {action.title}
                      </h3>
                      <p className="action-description">
                        {action.description}
                      </p>
                    </div>
                  </div>
                ) : action.autoform ? (
                  <div 
                    className="action-card autoform-card"
                    style={{ '--action-gradient': action.gradient }}
                    onClick={action.action}
                  >
                    <div className="action-icon autoform-icon">
                      <IconComponent />
                    </div>
                    <div className="action-content">
                      <h3 className={`action-title ${getCurrentLanguageClass()}`}>
                        {action.title}
                      </h3>
                      <p className="action-description">
                        {action.description}
                      </p>
                    </div>
                  </div>
                ) : action.multimodal ? (
                  <div 
                    className="action-card multimodal-card"
                    style={{ '--action-gradient': action.gradient }}
                    onClick={action.action}
                  >
                    <div className="action-icon multimodal-icon">
                      <IconComponent />
                    </div>
                    <div className="action-content">
                      <h3 className={`action-title ${getCurrentLanguageClass()}`}>
                        {action.title}
                      </h3>
                      <p className="action-description">
                        {action.description}
                      </p>
                    </div>
                  </div>
                ) : (
                  <Link 
                    to={action.link} 
                    className="action-card"
                    style={{ '--action-gradient': action.gradient }}
                  >
                    <div className="action-icon">
                      <IconComponent />
                    </div>
                    <div className="action-content">
                      <h3 className={`action-title ${getCurrentLanguageClass()}`}>
                        {action.title}
                      </h3>
                      <p className="action-description">
                        {action.description}
                      </p>
                    </div>
                  </Link>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Healthcare Summary */}
      <div className="healthcare-summary">
        <div className="summary-card">
          <div className="summary-content">
            <h3 className={`summary-title ${getCurrentLanguageClass()}`}>
              {language === 'hindi' ? 'आपका स्वास्थ्य साथी' : 'Your Health Companion'}
            </h3>
            <p className="summary-text">
              {language === 'hindi' 
                ? 'ASHA कार्यकर्ताओं के लिए विशेष रूप से डिज़ाइन किया गया। पारिवारिक पंजीकरण, टीकाकरण, स्वास्थ्य जांच, और रिपोर्ट प्रबंधन - सब कुछ आपकी आवाज़ से।'
                : 'Specially designed for ASHA workers. Family registration, vaccination, health checkups, and report management - all with your voice.'
              }
            </p>
          </div>
          <div className="summary-image">
            <img src="https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" alt="Healthcare" />
          </div>
        </div>
      </div>

      {/* Health Tips Section */}
      <motion.div 
        className="health-tips-section"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <div className="health-tips-header">
          <h2 className={getCurrentLanguageClass()}>
            {language === 'hindi' ? '💡 स्वास्थ्य सुझाव' : '💡 Health Tips'}
          </h2>
          <p className="health-tips-subtitle">
            {language === 'hindi' 
              ? 'ग्रामीण स्वास्थ्य के लिए व्यावहारिक सुझाव'
              : 'Practical tips for rural health'
            }
          </p>
        </div>
        
        <div className="health-tips-grid">
          <div className="health-tip-card prevention">
            <div className="tip-icon">🛡️</div>
            <h3 className={getCurrentLanguageClass()}>
              {language === 'hindi' ? 'रोकथाम' : 'Prevention'}
            </h3>
            <ul className="tip-list">
              <li>{language === 'hindi' ? '• हाथ धोना: बार-बार साबुन से 20 सेकंड तक' : '• Hand washing: Frequently with soap for 20 seconds'}</li>
              <li>{language === 'hindi' ? '• स्वच्छ पानी पिएं, उबालकर ठंडा करें' : '• Drink clean water, boil and cool'}</li>
              <li>{language === 'hindi' ? '• खाना ढककर रखें, मक्खी-मच्छर से बचें' : '• Cover food, protect from flies and mosquitoes'}</li>
            </ul>
          </div>
          
          <div className="health-tip-card nutrition">
            <div className="tip-icon">🥗</div>
            <h3 className={getCurrentLanguageClass()}>
              {language === 'hindi' ? 'पोषण' : 'Nutrition'}
            </h3>
            <ul className="tip-list">
              <li>{language === 'hindi' ? '• हरी सब्जियां: पालक, मेथी रोज खाएं' : '• Green vegetables: Spinach, fenugreek daily'}</li>
              <li>{language === 'hindi' ? '• दाल-चावल: प्रोटीन के लिए जरूरी' : '• Dal-rice: Essential for protein'}</li>
              <li>{language === 'hindi' ? '• फल: मौसमी फल विटामिन देते हैं' : '• Fruits: Seasonal fruits provide vitamins'}</li>
            </ul>
          </div>
          
          <div className="health-tip-card maternal">
            <div className="tip-icon">🤱</div>
            <h3 className={getCurrentLanguageClass()}>
              {language === 'hindi' ? 'मातृ स्वास्थ्य' : 'Maternal Health'}
            </h3>
            <ul className="tip-list">
              <li>{language === 'hindi' ? '• गर्भावस्था में आयरन की गोली रोज लें' : '• Take iron tablets daily during pregnancy'}</li>
              <li>{language === 'hindi' ? '• 4 बार डॉक्टर से जांच कराएं' : '• Get checked by doctor 4 times'}</li>
              <li>{language === 'hindi' ? '• संस्थागत प्रसव सुरक्षित होता है' : '• Institutional delivery is safer'}</li>
            </ul>
          </div>
          
          <div className="health-tip-card child">
            <div className="tip-icon">👶</div>
            <h3 className={getCurrentLanguageClass()}>
              {language === 'hindi' ? 'बच्चों का स्वास्थ्य' : 'Child Health'}
            </h3>
            <ul className="tip-list">
              <li>{language === 'hindi' ? '• जन्म के 1 घंटे में स्तनपान शुरू करें' : '• Start breastfeeding within 1 hour of birth'}</li>
              <li>{language === 'hindi' ? '• 6 महीने तक केवल माँ का दूध' : '• Only mother\'s milk for 6 months'}</li>
              <li>{language === 'hindi' ? '• समय पर टीकाकरण जरूरी है' : '• Timely vaccination is essential'}</li>
            </ul>
          </div>
        </div>
        
        <div className="seasonal-alert">
          <div className="alert-header">
            <span className="alert-icon">⚠️</span>
            <h3 className={getCurrentLanguageClass()}>
              {language === 'hindi' ? 'मौसमी चेतावनी' : 'Seasonal Alert'}
            </h3>
          </div>
          <p className="alert-text">
            {language === 'hindi' 
              ? 'बारिश के मौसम में: डेंगू, मलेरिया से बचाव के लिए घर के आसपास पानी न जमने दें। बुखार आने पर तुरंत PHC संपर्क करें।'
              : 'During monsoon: Prevent dengue, malaria by not allowing water to stagnate around home. Contact PHC immediately for fever.'
            }
          </p>
        </div>
      </motion.div>

      {/* Government Health Schemes */}
      <motion.div 
        className="schemes-section"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        <div className="schemes-header">
          <h2 className={getCurrentLanguageClass()}>
            {language === 'hindi' ? '🏛️ सरकारी स्वास्थ्य योजनाएं' : '🏛️ Government Health Schemes'}
          </h2>
          <p className="schemes-subtitle">
            {language === 'hindi' 
              ? 'ग्रामीण परिवारों के लिए मुफ्त स्वास्थ्य सेवाएं'
              : 'Free health services for rural families'
            }
          </p>
        </div>
        
        <div className="schemes-grid">
          <div className="scheme-card ayushman">
            <div className="scheme-header">
              <div className="scheme-icon">🏥</div>
              <div className="scheme-info">
                <h3 className={getCurrentLanguageClass()}>
                  {language === 'hindi' ? 'आयुष्मान भारत' : 'Ayushman Bharat'}
                </h3>
                <span className="scheme-amount">₹5 लाख तक</span>
              </div>
            </div>
            <ul className="scheme-benefits">
              <li>{language === 'hindi' ? '• निःशुल्क इलाज अस्पताल में' : '• Free treatment in hospitals'}</li>
              <li>{language === 'hindi' ? '• सर्जरी और दवाइयां मुफ्त' : '• Free surgery and medicines'}</li>
              <li>{language === 'hindi' ? '• गोल्डन कार्ड जरूरी' : '• Golden card required'}</li>
            </ul>
          </div>
          
          <div className="scheme-card pmjay">
            <div className="scheme-header">
              <div className="scheme-icon">👩‍⚕️</div>
              <div className="scheme-info">
                <h3 className={getCurrentLanguageClass()}>
                  {language === 'hindi' ? 'जननी सुरक्षा योजना' : 'Janani Suraksha Yojana'}
                </h3>
                <span className="scheme-amount">₹1,400</span>
              </div>
            </div>
            <ul className="scheme-benefits">
              <li>{language === 'hindi' ? '• संस्थागत प्रसव के लिए प्रोत्साहन' : '• Incentive for institutional delivery'}</li>
              <li>{language === 'hindi' ? '• मुफ्त चेकअप और दवाइयां' : '• Free checkups and medicines'}</li>
              <li>{language === 'hindi' ? '• ASHA को भी प्रोत्साहन' : '• ASHA also gets incentive'}</li>
            </ul>
          </div>
          
          <div className="scheme-card immunization">
            <div className="scheme-header">
              <div className="scheme-icon">💉</div>
              <div className="scheme-info">
                <h3 className={getCurrentLanguageClass()}>
                  {language === 'hindi' ? 'मिशन इंद्रधनुष' : 'Mission Indradhanush'}
                </h3>
                <span className="scheme-amount">निःशुल्क</span>
              </div>
            </div>
            <ul className="scheme-benefits">
              <li>{language === 'hindi' ? '• सभी बच्चों का टीकाकरण मुफ्त' : '• Free vaccination for all children'}</li>
              <li>{language === 'hindi' ? '• घर-घर जाकर टीकाकरण' : '• Door-to-door vaccination'}</li>
              <li>{language === 'hindi' ? '• गर्भवती महिलाओं का टीकाकरण' : '• Vaccination for pregnant women'}</li>
            </ul>
          </div>
        </div>
        
        <div className="eligibility-info">
          <h3 className={getCurrentLanguageClass()}>
            {language === 'hindi' ? '📋 पात्रता जांच' : '📋 Eligibility Check'}
          </h3>
          <div className="eligibility-steps">
            <div className="step">
              <span className="step-number">1</span>
              <span className="step-text">
                {language === 'hindi' ? 'राशन कार्ड और आधार कार्ड लेकर आएं' : 'Bring ration card and Aadhaar card'}
              </span>
            </div>
            <div className="step">
              <span className="step-number">2</span>
              <span className="step-text">
                {language === 'hindi' ? 'ASHA कार्यकर्ता से संपर्क करें' : 'Contact ASHA worker'}
              </span>
            </div>
            <div className="step">
              <span className="step-number">3</span>
              <span className="step-text">
                {language === 'hindi' ? 'नजदीकी PHC में जाकर पंजीकरण कराएं' : 'Visit nearest PHC for registration'}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Statistics */}
      {statistics && (
        <div className="statistics-section">
          <h2 className={`section-title ${getCurrentLanguageClass()}`}>
            Statistics
          </h2>
          
          <div className="stats-grid">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="stat-card total-records"
            >
              <div className="stat-icon">
                <FaFileAlt />
              </div>
              <div className="stat-content">
                <div className="stat-number">{statistics?.total_records || 0}</div>
                <div className="stat-label">
                  {language === 'hindi' ? 'कुल रिकॉर्ड' : 'Total Records'}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
              className="stat-card this-week"
            >
              <div className="stat-icon">
                <FaClock />
              </div>
              <div className="stat-content">
                <div className="stat-number">{statistics?.records_this_week || statistics?.records_today || 0}</div>
                <div className="stat-label">
                  {language === 'hindi' ? 'इस सप्ताह' : 'This Week'}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 }}
              className="stat-card avg-confidence"
            >
              <div className="stat-icon">
                <FaArrowUp />
              </div>
              <div className="stat-content">
                <div className="stat-number">
                  {Math.round((statistics?.average_confidence || 0) * 100)}%
                </div>
                <div className="stat-label">
                  {language === 'hindi' ? 'AI सटीकता' : 'AI Accuracy'}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 }}
              className="stat-card form-types"
            >
              <div className="stat-icon">
                <FaChartBar />
              </div>
              <div className="stat-content">
                <div className="stat-number">
                  {Object.keys(statistics?.form_types || statistics?.records_by_form_type || {}).length}
                </div>
                <div className="stat-label">
                  {language === 'hindi' ? 'फॉर्म प्रकार' : 'Form Types'}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Form Type Breakdown */}
          <div className="form-type-breakdown">
            <h3 className={`breakdown-title ${getCurrentLanguageClass()}`}>
              Form Type Analysis
            </h3>
            
            <div className="breakdown-list">
              {Object.entries(statistics?.form_types || statistics?.records_by_form_type || {}).map(([formType, count], index) => (
                <motion.div
                  key={formType}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  className="breakdown-item"
                >
                  <div className="breakdown-info">
                    <span className="breakdown-name">{formType}</span>
                    <span className="breakdown-count">{count}</span>
                  </div>
                  <div className="breakdown-bar">
                    <div 
                      className="breakdown-fill"
                      style={{ 
                        width: `${((count / (statistics?.total_records || 1)) * 100)}%` 
                      }}
                    ></div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Records */}
      {recentRecords.length > 0 && (
        <div className="recent-records">
          <div className="recent-header">
            <h2 className={`section-title ${getCurrentLanguageClass()}`}>
              Recent Records
            </h2>
            <Link to="/records" className="view-all-link">
              {language === 'hindi' ? 'सभी देखें →' : 'View All →'}
            </Link>
          </div>
          
          <div className="recent-list">
            {recentRecords.map((record, index) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 + index * 0.1 }}
                className="recent-item"
              >
                <div className="recent-icon">
                  <FaUsers />
                </div>
                <div className="recent-content">
                  <div className="recent-patient">{record.patient_name}</div>
                  <div className="recent-type">{record.form_type}</div>
                  <div className="recent-date">
                    {new Date(record.created_at).toLocaleDateString('en-IN')}
                  </div>
                </div>
                <div className="recent-confidence">
                  {Math.round(record.confidence_score * 100)}%
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Auto Form Filler Modal */}
      {showAutoFormFiller && (
        <AutoFormFiller 
          language={language}
          onClose={() => setShowAutoFormFiller(false)}
        />
      )}

      {/* Multimodal Input Modal */}
      {showMultimodalInput && (
        <MultimodalInput 
          language={language}
          patientId={currentUser?.id || 'unknown'}
          onClose={() => setShowMultimodalInput(false)}
        />
      )}

      {/* Emergency Mode Modal */}
      {showEmergencyMode && (
        <EmergencyMode 
          language={language}
          onClose={() => setShowEmergencyMode(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;