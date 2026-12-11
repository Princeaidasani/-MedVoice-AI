import React from 'react';
import { FaStethoscope, FaBaby, FaSyringe, FaLungs, FaHome, FaPills } from 'react-icons/fa';
import { useLanguage } from './LanguageProvider';
import './FormSelector.css';

const FormSelector = ({ selectedFormType, onFormTypeChange, language, onLanguageChange }) => {
  const { t, getCurrentLanguageClass } = useLanguage();

  const formTypes = [
    {
      value: 'patient_visit',
      icon: FaStethoscope,
      title: t('patient_visit'),
      description: {
        english: 'General patient examination and treatment',
        hindi: 'सामान्य मरीज़ की जांच और इलाज',
        bilingual: 'General patient examination / सामान्य मरीज़ की जांच'
      },
      color: '#2E86AB'
    },
    {
      value: 'anc_visit',
      icon: FaBaby,
      title: t('anc_visit'),
      description: {
        english: 'Antenatal care for pregnant women',
        hindi: 'गर्भवती महिलाओं की देखभाल',
        bilingual: 'Antenatal care / गर्भवती महिलाओं की देखभाल'
      },
      color: '#A23B72'
    },
    {
      value: 'immunization',
      icon: FaSyringe,
      title: t('immunization'),
      description: {
        english: 'Child vaccination and immunization',
        hindi: 'बच्चों का टीकाकरण',
        bilingual: 'Child vaccination / बच्चों का टीकाकरण'
      },
      color: '#4CAF50'
    },
    {
      value: 'tb_followup',
      icon: FaLungs,
      title: t('tb_followup'),
      description: {
        english: 'Tuberculosis treatment follow-up',
        hindi: 'टीबी इलाज की फॉलो-अप',
        bilingual: 'TB follow-up / टीबी इलाज की फॉलो-अप'
      },
      color: '#FF9800'
    },
    {
      value: 'village_survey',
      icon: FaHome,
      title: t('village_survey'),
      description: {
        english: 'Community health survey',
        hindi: 'समुदायिक स्वास्थ्य सर्वेक्षण',
        bilingual: 'Community health survey / समुदायिक स्वास्थ्य सर्वेक्षण'
      },
      color: '#9C27B0'
    },
    {
      value: 'medicine_distribution',
      icon: FaPills,
      title: t('medicine_distribution'),
      description: {
        english: 'Medicine distribution and inventory',
        hindi: 'दवा वितरण और स्टॉक',
        bilingual: 'Medicine distribution / दवा वितरण और स्टॉक'
      },
      color: '#607D8B'
    }
  ];

  const languageOptions = [
    { value: 'english', label: 'English' },
    { value: 'hindi', label: 'हिंदी' },
    { value: 'bilingual', label: 'Both / दोनों' }
  ];

  const getDescription = (form) => {
    return form.description[language] || form.description.english;
  };

  return (
    <div className="form-selector">
      <div className="selector-header">
        <h3 className={`heading-3 ${getCurrentLanguageClass()}`}>
          📋 {language === 'hindi' ? 'फॉर्म प्रकार चुनें' : 'Select Form Type'}
        </h3>
        
        {/* Language Selector */}
        <div className="language-selector-inline">
          <label className="form-label">
            🌐 {t('language')}
          </label>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="form-select language-select"
          >
            {languageOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-grid">
        {formTypes.map((form) => {
          const IconComponent = form.icon;
          const isSelected = selectedFormType === form.value;
          
          return (
            <div
              key={form.value}
              className={`form-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onFormTypeChange(form.value)}
              style={{
                '--form-color': form.color,
                '--form-color-light': `${form.color}20`
              }}
            >
              <div className="form-card-header">
                <div className="form-icon">
                  <IconComponent />
                </div>
                <div className="form-selection-indicator">
                  {isSelected && <div className="selection-dot"></div>}
                </div>
              </div>
              
              <div className="form-card-content">
                <h4 className={`form-title ${getCurrentLanguageClass()}`}>
                  {form.title}
                </h4>
                <p className="form-description">
                  {getDescription(form)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="selected-form-info">
        {selectedFormType && (
          <div className="info-card">
            <h4 className={`${getCurrentLanguageClass()}`}>
              ✅ {language === 'hindi' ? 'चुना गया फॉर्म' : 'Selected Form'}:
            </h4>
            <p className={`selected-form-name ${getCurrentLanguageClass()}`}>
              {formTypes.find(f => f.value === selectedFormType)?.title}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FormSelector;