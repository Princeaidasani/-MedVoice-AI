import React from 'react';
import { FaUser, FaMapMarkerAlt, FaLanguage } from 'react-icons/fa';
import { useLanguage } from './LanguageProvider';
import './Header.css';

const Header = ({ language, onLanguageChange, currentUser }) => {
  const { t, getCurrentLanguageClass } = useLanguage();

  const languageOptions = [
    { value: 'english', label: 'English' },
    { value: 'hindi', label: 'हिंदी' },
    { value: 'bilingual', label: 'Both / दोनों' }
  ];

  return (
    <header className="app-header">
      <div className="header-container">
        {/* Logo and Title */}
        <div className="header-brand">
          <div className="header-logo">
            ASHA
          </div>
          <div className="brand-text">
            <h1 className={`header-title ${getCurrentLanguageClass()}`}>
              {language === 'hindi' ? 'ASHA सहायक' : 'ASHA Digital Assistant'}
            </h1>
            <p className={`header-subtitle ${getCurrentLanguageClass()}`}>
              {language === 'hindi' ? 'Health Worker Assistant' : 'Voice-to-Form Medical Records'}
            </p>
          </div>
        </div>

        {/* User Info and Controls */}
        <div className="header-nav">
          {/* Status Indicator */}
          <div className="header-status">
            <div className="status-indicator"></div>
            <span className="status-text">System Active</span>
          </div>

          {/* Language Selector */}
          <div className="language-selector">
            <FaLanguage className="language-icon" />
            <select 
              value={language} 
              onChange={(e) => onLanguageChange(e.target.value)}
              className="language-select"
            >
              {languageOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* User Info */}
          <div className="user-info">
            <div className="user-avatar">
              <FaUser />
            </div>
            <div className="user-details">
              <span className="user-name">{currentUser.name}</span>
              <span className="user-location">
                <FaMapMarkerAlt className="location-icon" />
                {currentUser.location}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;