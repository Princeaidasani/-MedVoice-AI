import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaUser, FaBaby, FaSyringe, FaLungs, FaBell, FaCheck, FaClock, FaMapMarkerAlt } from 'react-icons/fa';
import { useLanguage } from './LanguageProvider';
import './VisitScheduler.css';

const VisitScheduler = ({ language }) => {
  const { getCurrentLanguageClass } = useLanguage();
  const [todayVisits, setTodayVisits] = useState([]);
  const [upcomingVisits, setUpcomingVisits] = useState([]);
  const [completedVisits, setCompletedVisits] = useState([]);
  const [voiceReminder, setVoiceReminder] = useState('');

  // Sample patient data with due dates
  const samplePatients = [
    {
      id: 1,
      name: 'प्रिया शर्मा / Priya Sharma',
      type: 'pregnancy',
      visitType: 'ANC Visit',
      dueDate: new Date(),
      location: 'गांव मुहल्ला 1 / Village Mohalla 1',
      details: '7 महीने गर्भवती / 7 months pregnant',
      priority: 'high',
      lastVisit: '2 weeks ago'
    },
    {
      id: 2,
      name: 'बेबी आनंद / Baby Anand', 
      type: 'newborn',
      visitType: 'Newborn Visit',
      dueDate: new Date(),
      location: 'गांव मुहल्ला 2 / Village Mohalla 2',
      details: '15 दिन का नवजात / 15 days old newborn',
      priority: 'high',
      lastVisit: '1 week ago'
    },
    {
      id: 3,
      name: 'राहुल कुमार / Rahul Kumar',
      type: 'immunization',
      visitType: 'Vaccination',
      dueDate: new Date(),
      location: 'गांव मुहल्ला 3 / Village Mohalla 3', 
      details: 'DPT की तीसरी खुराक / DPT 3rd dose',
      priority: 'medium',
      lastVisit: '1 month ago'
    },
    {
      id: 4,
      name: 'सुरेश पटेल / Suresh Patel',
      type: 'tb_followup',
      visitType: 'TB Follow-up',
      dueDate: new Date(Date.now() + 86400000), // Tomorrow
      location: 'गांव मुहल्ला 4 / Village Mohalla 4',
      details: 'TB उपचार का चौथा महीना / TB treatment 4th month',
      priority: 'high',
      lastVisit: '2 weeks ago'
    }
  ];

  useEffect(() => {
    // Categorize visits by date
    const today = new Date();
    const tomorrow = new Date(Date.now() + 86400000);
    
    const todayList = samplePatients.filter(patient => 
      patient.dueDate.toDateString() === today.toDateString()
    );
    
    const upcomingList = samplePatients.filter(patient => 
      patient.dueDate > today && patient.dueDate <= new Date(Date.now() + 7 * 86400000)
    );
    
    setTodayVisits(todayList);
    setUpcomingVisits(upcomingList);
    
    // Generate voice reminder
    generateVoiceReminder(todayList);
  }, []);

  const generateVoiceReminder = (visits) => {
    const pregnancyCount = visits.filter(v => v.type === 'pregnancy').length;
    const newbornCount = visits.filter(v => v.type === 'newborn').length;
    const immunizationCount = visits.filter(v => v.type === 'immunization').length;
    const tbCount = visits.filter(v => v.type === 'tb_followup').length;

    const hindiReminder = `आज आपको ${pregnancyCount} गर्भवती महिलाओं, ${newbornCount} नवजात बच्चों, ${immunizationCount} टीकाकरण, और ${tbCount} TB मरीजों से मिलना है।`;
    const englishReminder = `Today you need to visit ${pregnancyCount} pregnant women, ${newbornCount} newborns, ${immunizationCount} immunizations, and ${tbCount} TB patients.`;
    
    setVoiceReminder(language === 'hindi' ? hindiReminder : englishReminder);
  };

  const playVoiceReminder = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(voiceReminder);
      utterance.lang = language === 'hindi' ? 'hi-IN' : 'en-US';
      speechSynthesis.speak(utterance);
    }
  };

  const markVisitComplete = (visitId) => {
    const visit = todayVisits.find(v => v.id === visitId);
    if (visit) {
      setCompletedVisits([...completedVisits, { ...visit, completedAt: new Date() }]);
      setTodayVisits(todayVisits.filter(v => v.id !== visitId));
    }
  };

  const getVisitIcon = (type) => {
    switch (type) {
      case 'pregnancy': return <FaUser className="visit-icon pregnancy" />;
      case 'newborn': return <FaBaby className="visit-icon newborn" />;
      case 'immunization': return <FaSyringe className="visit-icon immunization" />;
      case 'tb_followup': return <FaLungs className="visit-icon tb" />;
      default: return <FaCalendarAlt className="visit-icon default" />;
    }
  };

  const getPriorityClass = (priority) => {
    return `priority-${priority}`;
  };

  return (
    <div className="visit-scheduler">
      <div className="scheduler-header">
        <h1 className={`scheduler-title ${getCurrentLanguageClass()}`}>
          {language === 'hindi' ? '📅 आज की यात्रा सूची' : '📅 Today\'s Visit Schedule'}
        </h1>
        
        {/* Voice Reminder */}
        <motion.div 
          className="voice-reminder-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="reminder-content">
            <FaBell className="reminder-icon" />
            <p className="reminder-text">{voiceReminder}</p>
            <button 
              className="play-reminder-btn"
              onClick={playVoiceReminder}
              title={language === 'hindi' ? 'आवाज़ में सुनें' : 'Play Voice Reminder'}
            >
              🔊
            </button>
          </div>
        </motion.div>
      </div>

      {/* Today's Visits */}
      <motion.div 
        className="visits-section today-visits"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <h2 className={getCurrentLanguageClass()}>
          {language === 'hindi' ? '🚨 आज की अवश्यक यात्राएं' : '🚨 Today\'s Essential Visits'}
          <span className="visit-count">({todayVisits.length})</span>
        </h2>
        
        <div className="visits-grid">
          {todayVisits.map((visit, index) => (
            <motion.div
              key={visit.id}
              className={`visit-card ${getPriorityClass(visit.priority)}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
            >
              <div className="visit-header">
                {getVisitIcon(visit.type)}
                <div className="visit-info">
                  <h3 className="patient-name">{visit.name}</h3>
                  <span className="visit-type">{visit.visitType}</span>
                </div>
                <div className="priority-indicator">
                  {visit.priority === 'high' && '🔴'}
                  {visit.priority === 'medium' && '🟡'}
                  {visit.priority === 'low' && '🟢'}
                </div>
              </div>
              
              <div className="visit-details">
                <div className="detail-item">
                  <FaMapMarkerAlt className="detail-icon" />
                  <span>{visit.location}</span>
                </div>
                <div className="detail-item">
                  <FaClock className="detail-icon" />
                  <span>{visit.details}</span>
                </div>
                <div className="last-visit">
                  {language === 'hindi' ? 'पिछली यात्रा' : 'Last visit'}: {visit.lastVisit}
                </div>
              </div>
              
              <div className="visit-actions">
                <button 
                  className="complete-btn"
                  onClick={() => markVisitComplete(visit.id)}
                >
                  <FaCheck />
                  {language === 'hindi' ? 'पूरा किया' : 'Mark Complete'}
                </button>
                <button className="navigate-btn">
                  <FaMapMarkerAlt />
                  {language === 'hindi' ? 'दिशा' : 'Navigate'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Upcoming Visits */}
      <motion.div 
        className="visits-section upcoming-visits"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <h2 className={getCurrentLanguageClass()}>
          {language === 'hindi' ? '📋 आगामी यात्राएं' : '📋 Upcoming Visits'}
          <span className="visit-count">({upcomingVisits.length})</span>
        </h2>
        
        <div className="upcoming-list">
          {upcomingVisits.map((visit, index) => (
            <motion.div
              key={visit.id}
              className="upcoming-item"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              {getVisitIcon(visit.type)}
              <div className="upcoming-info">
                <span className="upcoming-name">{visit.name}</span>
                <span className="upcoming-date">
                  {visit.dueDate.toLocaleDateString('hi-IN')} - {visit.visitType}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Completed Visits */}
      {completedVisits.length > 0 && (
        <motion.div 
          className="visits-section completed-visits"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <h2 className={getCurrentLanguageClass()}>
            {language === 'hindi' ? '✅ पूरी की गई यात्राएं' : '✅ Completed Visits'}
            <span className="visit-count">({completedVisits.length})</span>
          </h2>
          
          <div className="completed-list">
            {completedVisits.map((visit, index) => (
              <div key={visit.id} className="completed-item">
                <FaCheck className="completed-icon" />
                <span>{visit.name} - {visit.visitType}</span>
                <span className="completed-time">
                  {visit.completedAt.toLocaleTimeString('hi-IN')}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default VisitScheduler;