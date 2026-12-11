import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaHome, FaMicrophone, FaFileAlt, FaQuestionCircle, FaCalendarAlt } from 'react-icons/fa';
import { useLanguage } from './LanguageProvider';
import './Navigation.css';

const Navigation = ({ language }) => {
  const { t, getCurrentLanguageClass } = useLanguage();

  const navItems = [
    {
      path: '/',
      icon: FaHome,
      label: t('dashboard'),
      description: language === 'hindi' ? 'मुख्य पृष्ठ' : 'Overview & Statistics'
    },
    {
      path: '/record',
      icon: FaMicrophone,
      label: t('record'),
      description: language === 'hindi' ? 'नई रिकॉर्डिंग' : 'New Voice Recording'
    },
    {
      path: '/records',
      icon: FaFileAlt,
      label: t('records'),
      description: language === 'hindi' ? 'सभी रिकॉर्ड' : 'All Medical Records'
    },
    {
      path: '/scheduler',
      icon: FaCalendarAlt,
      label: language === 'hindi' ? 'यात्रा सूची' : 'Visit Schedule',
      description: language === 'hindi' ? 'दैनिक यात्रा योजना' : 'Daily Visit Planner'
    },
    {
      path: '/help',
      icon: FaQuestionCircle,
      label: t('help'),
      description: language === 'hindi' ? 'सहायता गाइड' : 'Help & Guide'
    }
  ];

  return (
    <nav className="navigation">
      <div className="nav-content">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => 
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <div className="nav-icon">
                <IconComponent />
              </div>
              <div className="nav-text">
                <span className={`nav-label ${getCurrentLanguageClass()}`}>
                  {item.label}
                </span>
                <span className="nav-description">
                  {item.description}
                </span>
              </div>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default Navigation;