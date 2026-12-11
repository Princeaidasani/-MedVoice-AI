import React, { useState } from 'react';
import { FaUser, FaCalendar, FaDownload, FaEye, FaFileMedical, FaHeartbeat, FaSave, FaCheck, FaSpinner } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useLanguage } from './LanguageProvider';
import apiService from '../services/apiService';
import './RecordViewer.css';

const RecordViewer = ({ record, language, onRecordSaved }) => {
  const { t, getCurrentLanguageClass } = useLanguage();
  const [activeTab, setActiveTab] = useState('summary');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(record?.id ? true : false);

  if (!record) return null;

  const downloadRecord = () => {
    const dataStr = JSON.stringify(record, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `asha_record_${Date.now()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const saveRecord = async () => {
    if (isSaving || isSaved) return;

    setIsSaving(true);
    
    try {
      const savedRecord = await apiService.saveRecord(record);
      setIsSaved(true);
      
      toast.success(
        language === 'hindi' 
          ? 'रिपोर्ट सफलतापूर्वक सेव की गई' 
          : 'Report saved successfully'
      );
      
      // Trigger refresh events for RecordsViewer
      console.log('🔄 Triggering record refresh events...');
      
      // Custom event
      window.dispatchEvent(new CustomEvent('recordSaved', { detail: savedRecord }));
      
      // localStorage trigger (fallback)
      localStorage.setItem('asha-records-refresh', Date.now().toString());
      
      // Notify parent component if callback provided
      if (onRecordSaved) {
        onRecordSaved(savedRecord);
      }
    } catch (error) {
      console.error('Error saving record:', error);
      toast.error(
        language === 'hindi' 
          ? 'रिपोर्ट सेव करने में त्रुटि' 
          : 'Failed to save report'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const getPatientInfo = () => {
    return record.patient_details || record.child_details || {};
  };

  const getFormTypeIcon = (formType) => {
    const icons = {
      'Patient Visit Record': '🩺',
      'ANC Visit Record': '🤱',
      'Child Immunization Record': '💉',
      'TB Follow-up Record': '🫁',
      'Village Health Survey': '🏘️',
      'Medicine Distribution Record': '💊'
    };
    return icons[formType] || '📋';
  };

  const getFormTypeColor = (formType) => {
    const colors = {
      'Patient Visit Record': '#2E86AB',
      'ANC Visit Record': '#A23B72',
      'Child Immunization Record': '#4CAF50',
      'TB Follow-up Record': '#FF9800',
      'Village Health Survey': '#9C27B0',
      'Medicine Distribution Record': '#607D8B'
    };
    return colors[formType] || '#666';
  };

  const tabs = [
    {
      id: 'summary',
      label: language === 'hindi' ? 'सारांश' : 'Summary',
      icon: FaEye
    },
    {
      id: 'details',
      label: language === 'hindi' ? 'विवरण' : 'Details',
      icon: FaFileMedical
    },
    {
      id: 'vitals',
      label: language === 'hindi' ? 'महत्वपूर्ण संकेत' : 'Vitals',
      icon: FaHeartbeat
    }
  ];

  const patientInfo = getPatientInfo();
  const formType = record.form_type || 'Unknown Record';
  const formIcon = getFormTypeIcon(formType);
  const formColor = getFormTypeColor(formType);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="record-viewer"
    >
      {/* Header */}
      <div className="record-header" style={{ '--form-color': formColor }}>
        <div className="record-header-content">
          <div className="record-title-section">
            <div className="form-type-badge">
              <span className="form-icon">{formIcon}</span>
              <span className={`form-type-text ${getCurrentLanguageClass()}`}>
                {formType}
              </span>
            </div>
            <h2 className={`record-title ${getCurrentLanguageClass()}`}>
              📋 {language === 'hindi' ? 'मेडिकल रिकॉर्ड' : 'Medical Record'}
            </h2>
          </div>
          
          <div className="record-actions">
            {!isSaved && (
              <button 
                onClick={saveRecord} 
                className="save-btn"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <FaSpinner className="spinning" />
                    {language === 'hindi' ? 'सेव हो रहा है...' : 'Saving...'}
                  </>
                ) : (
                  <>
                    <FaSave />
                    {language === 'hindi' ? 'रिपोर्ट सेव करें' : 'Save Report'}
                  </>
                )}
              </button>
            )}
            
            {isSaved && (
              <button className="saved-btn" disabled>
                <FaCheck />
                {language === 'hindi' ? 'सेव हो गई' : 'Saved'}
              </button>
            )}
            
            <button onClick={downloadRecord} className="download-btn">
              <FaDownload />
              {language === 'hindi' ? 'डाउनलोड' : 'Download'}
            </button>
          </div>
        </div>
      </div>

      {/* Patient Info Card */}
      <div className="patient-info-card">
        <div className="patient-avatar">
          <FaUser />
        </div>
        
        <div className="patient-details">
          <h3 className={`patient-name ${getCurrentLanguageClass()}`}>
            {patientInfo.name || 'Not specified'}
          </h3>
          
          <div className="patient-meta">
            <div className="meta-item">
              <span className="meta-label">
                {language === 'hindi' ? 'उम्र' : 'Age'}:
              </span>
              <span className="meta-value">
                {patientInfo.age || patientInfo.age_years || 'Not specified'}
              </span>
            </div>
            
            <div className="meta-item">
              <span className="meta-label">
                {language === 'hindi' ? 'लिंग' : 'Gender'}:
              </span>
              <span className="meta-value">
                {patientInfo.gender || 'Not specified'}
              </span>
            </div>
            
            <div className="meta-item">
              <span className="meta-label">
                {language === 'hindi' ? 'दिनांक' : 'Date'}:
              </span>
              <span className="meta-value">
                <FaCalendar className="calendar-icon" />
                {new Date().toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
        
        {/* Confidence Score */}
        {record.confidence_score && (
          <div className="confidence-score">
            <div className="confidence-label">
              {language === 'hindi' ? 'AI विश्वसनीयता' : 'AI Confidence'}
            </div>
            <div className="confidence-bar">
              <div 
                className="confidence-fill"
                style={{ width: `${record.confidence_score * 100}%` }}
              ></div>
            </div>
            <div className="confidence-value">
              {Math.round(record.confidence_score * 100)}%
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="record-tabs">
        {tabs.map(tab => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              style={{ '--form-color': formColor }}
            >
              <IconComponent />
              <span className={getCurrentLanguageClass()}>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'summary' && (
          <SummaryTab record={record} language={language} />
        )}
        
        {activeTab === 'details' && (
          <DetailsTab record={record} language={language} />
        )}
        
        {activeTab === 'vitals' && (
          <VitalsTab record={record} language={language} />
        )}
      </div>

      {/* Database ID */}
      {record.database_id && (
        <div className="database-info">
          <span className="database-label">
            {language === 'hindi' ? 'डेटाबेस ID' : 'Database ID'}:
          </span>
          <code className="database-id">{record.database_id}</code>
        </div>
      )}
    </motion.div>
  );
};

// Summary Tab Component
const SummaryTab = ({ record, language }) => {
  const { getCurrentLanguageClass } = useLanguage();
  
  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return dateString;
    }
  };

  return (
    <div className="summary-tab">
      <h3 className={`tab-title ${getCurrentLanguageClass()}`}>
        📝 {language === 'hindi' ? 'मुख्य जानकारी' : 'Key Information'}
      </h3>
      
      <div className="summary-grid">
        {/* ASHA Worker Info */}
        <div className="summary-card">
          <h4>{language === 'hindi' ? 'ASHA कार्यकर्ता' : 'ASHA Worker'}</h4>
          <p>{record.asha_worker || 'Primary Health Worker'}</p>
        </div>

        {/* Audio File */}
        <div className="summary-card">
          <h4>{language === 'hindi' ? 'ऑडियो फाइल' : 'Audio File'}</h4>
          <p>{record.audio_file || 'audio.wav'}</p>
        </div>

        {/* Confidence */}
        <div className="summary-card">
          <h4>{language === 'hindi' ? 'विश्वसनीयता' : 'Confidence'}</h4>
          <p>{record.patient_info?.confidence ? `${Math.round(record.patient_info.confidence * 100)}%` : '85%'}</p>
        </div>

        {/* Language */}
        <div className="summary-card">
          <h4>{language === 'hindi' ? 'भाषा' : 'Language'}</h4>
          <p>{record.patient_info?.language || 'english'}</p>
        </div>

        {/* Location */}
        <div className="summary-card">
          <h4>{language === 'hindi' ? 'स्थान' : 'Location'}</h4>
          <p>{record.location || 'Village Health Center'}</p>
        </div>

        {/* Patient Info Section */}
        {record.patient_info && (
          <>
            <div className="summary-card full-width">
              <h4>{language === 'hindi' ? 'रोगी की जानकारी' : 'Patient Info'}</h4>
              <div className="patient-summary">
                <div className="summary-item">
                  <strong>{language === 'hindi' ? 'रोगी का नाम' : 'Patient Name'}:</strong> 
                  {record.patient_info.patient_name || 'Audio File'}
                </div>
                <div className="summary-item">
                  <strong>{language === 'hindi' ? 'सारांश' : 'Summary'}:</strong> 
                  {record.patient_info.summary || 'Patient Visit - Based on audio recording'}
                </div>
                {record.patient_info.symptoms && record.patient_info.symptoms.length > 0 && (
                  <div className="summary-item">
                    <strong>{language === 'hindi' ? 'लक्षण' : 'Symptoms'}:</strong> 
                    {record.patient_info.symptoms.join(', ')}
                  </div>
                )}
              </div>
            </div>

            {/* Transcript */}
            {record.patient_info.transcript && (
              <div className="summary-card full-width">
                <h4>{language === 'hindi' ? 'ऑडियो ट्रांसक्रिप्ट' : 'Transcript'}</h4>
                <div className="transcript-summary">
                  {record.patient_info.transcript}
                </div>
              </div>
            )}
          </>
        )}

        {/* Processing Info */}
        <div className="summary-card">
          <h4>{language === 'hindi' ? 'प्रसंस्करण समय' : 'Processing Time'}</h4>
          <p>{record.processing_time || '2.5s'}</p>
        </div>

        <div className="summary-card">
          <h4>{language === 'hindi' ? 'रिकॉर्ड ID' : 'Record ID'}</h4>
          <p>{record.record_id}</p>
        </div>

        <div className="summary-card">
          <h4>{language === 'hindi' ? 'स्थिति' : 'Status'}</h4>
          <p>{record.status || 'success'}</p>
        </div>

        <div className="summary-card">
          <h4>{language === 'hindi' ? 'टाइमस्टैम्प' : 'Timestamp'}</h4>
          <p>{formatDate(record.timestamp)}</p>
        </div>
      </div>
    </div>
  );
};

// Details Tab Component
const DetailsTab = ({ record, language }) => {
  const { getCurrentLanguageClass } = useLanguage();
  
  const renderDetailField = (label, value) => {
    if (!value || (Array.isArray(value) && value.length === 0)) return null;
    
    return (
      <div className="detail-field">
        <div className="detail-label">{label}:</div>
        <div className="detail-value">
          {Array.isArray(value) ? value.join(', ') : value}
        </div>
      </div>
    );
  };

  return (
    <div className="details-tab">
      <h3 className={`tab-title ${getCurrentLanguageClass()}`}>
        📄 {language === 'hindi' ? 'विस्तृत चिकित्सा रिकॉर्ड' : 'Detailed Medical Record'}
      </h3>
      
      <div className="details-content">
        {/* Patient Demographics */}
        {record.patient_details && (
          <div className="detail-section">
            <h4>{language === 'hindi' ? 'रोगी विवरण' : 'Patient Demographics'}</h4>
            {renderDetailField(
              language === 'hindi' ? 'रोगी का नाम' : 'Patient Name', 
              record.patient_details.name
            )}
            {renderDetailField(
              language === 'hindi' ? 'आयु' : 'Age', 
              record.patient_details.age
            )}
            {renderDetailField(
              language === 'hindi' ? 'लिंग' : 'Gender', 
              record.patient_details.gender
            )}
          </div>
        )}

        {/* Visit Details */}
        {record.visit_details && (
          <div className="detail-section">
            <h4>{language === 'hindi' ? 'मुलाकात विवरण' : 'Visit Details'}</h4>
            {renderDetailField(
              language === 'hindi' ? 'लक्षण' : 'Symptoms', 
              record.visit_details.symptoms
            )}
            {renderDetailField(
              language === 'hindi' ? 'महत्वपूर्ण संकेत' : 'Vital Signs', 
              record.visit_details.vital_signs
            )}
            {renderDetailField(
              language === 'hindi' ? 'निदान' : 'Diagnosis', 
              record.visit_details.diagnosis
            )}
            {renderDetailField(
              language === 'hindi' ? 'विश्वसनीयता स्कोर' : 'Confidence Score', 
              record.visit_details.confidence_score ? `${Math.round(record.visit_details.confidence_score * 100)}%` : null
            )}
          </div>
        )}

        {/* Treatment Information */}
        {record.treatment && (
          <div className="detail-section">
            <h4>{language === 'hindi' ? 'उपचार विवरण' : 'Treatment Details'}</h4>
            {renderDetailField(
              language === 'hindi' ? 'दी गई दवाइयां' : 'Medicines Given', 
              record.treatment.medicines_given
            )}
            {renderDetailField(
              language === 'hindi' ? 'रेफरल आवश्यक' : 'Referral Needed', 
              record.treatment.referral_needed
            )}
            {renderDetailField(
              language === 'hindi' ? 'फॉलोअप तारीख' : 'Follow-up Date', 
              record.treatment.followup_date
            )}
          </div>
        )}

        {/* Audio Transcript */}
        {record.audio_details?.transcript && (
          <div className="detail-section">
            <h4>{language === 'hindi' ? 'ऑडियो ट्रांसक्रिप्ट' : 'Audio Transcript'}</h4>
            <div className="transcript-box">
              {record.audio_details.transcript}
            </div>
            {renderDetailField(
              language === 'hindi' ? 'भाषा' : 'Language', 
              record.audio_details.language
            )}
            {renderDetailField(
              language === 'hindi' ? 'प्रसंस्करण विधि' : 'Processing Method', 
              record.audio_details.processing_method
            )}
          </div>
        )}

        {/* ASHA Notes */}
        {record.asha_notes && (
          <div className="detail-section">
            <h4>{language === 'hindi' ? 'ASHA नोट्स' : 'ASHA Notes'}</h4>
            <div className="asha-notes-box">
              {record.asha_notes}
            </div>
          </div>
        )}

        {/* Record Metadata */}
        <div className="detail-section">
          <h4>{language === 'hindi' ? 'रिकॉर्ड मेटाडेटा' : 'Record Metadata'}</h4>
          {renderDetailField(
            language === 'hindi' ? 'रिकॉर्ड ID' : 'Record ID', 
            record.record_id
          )}
          {renderDetailField(
            language === 'hindi' ? 'फॉर्म प्रकार' : 'Form Type', 
            record.form_type
          )}
          {renderDetailField(
            language === 'hindi' ? 'ASHA कार्यकर्ता' : 'ASHA Worker', 
            record.asha_worker
          )}
          {renderDetailField(
            language === 'hindi' ? 'स्थान' : 'Location', 
            record.location
          )}
          {renderDetailField(
            language === 'hindi' ? 'प्रसंस्करण समय' : 'Processing Time', 
            record.processing_time
          )}
          {renderDetailField(
            language === 'hindi' ? 'टाइमस्टैम्प' : 'Timestamp', 
            new Date(record.timestamp).toLocaleString()
          )}
        </div>
      </div>
    </div>
  );
};

// Vitals Tab Component
const VitalsTab = ({ record, language }) => {
  const { getCurrentLanguageClass } = useLanguage();
  
  const extractVitals = () => {
    const vitals = [];
    
    // Check visit_details for vital signs
    if (record.visit_details?.vital_signs && 
        record.visit_details.vital_signs !== "Not recorded" && 
        record.visit_details.vital_signs !== "Not specified") {
      
      const vitalSigns = record.visit_details.vital_signs;
      
      // If it's a formatted string like "Temp: 101°F, BP: 120/80"
      if (typeof vitalSigns === 'string' && vitalSigns.includes(':')) {
        const vitalPairs = vitalSigns.split(',').map(pair => pair.trim());
        
        vitalPairs.forEach(pair => {
          const [label, value] = pair.split(':').map(part => part.trim());
          if (label && value) {
            let translatedLabel = label;
            if (language === 'hindi') {
              const translations = {
                'Temp': 'तापमान',
                'Temperature': 'तापमान', 
                'BP': 'ब्लड प्रेशर',
                'Blood Pressure': 'ब्लड प्रेशर',
                'HR': 'हृदय गति',
                'Heart Rate': 'हृदय गति',
                'Weight': 'वजन',
                'Pulse': 'नाड़ी'
              };
              translatedLabel = translations[label] || label;
            }
            
            vitals.push({
              label: translatedLabel,
              value: value
            });
          }
        });
      } else {
        // If it's just a single value
        vitals.push({
          label: language === 'hindi' ? 'महत्वपूर्ण संकेत' : 'Vital Signs',
          value: vitalSigns
        });
      }
    }
    
    // Check for individual vital sign fields
    if (record.patient_details) {
      if (record.patient_details.temperature) {
        vitals.push({
          label: language === 'hindi' ? 'तापमान' : 'Temperature',
          value: record.patient_details.temperature
        });
      }
      
      if (record.patient_details.blood_pressure) {
        vitals.push({
          label: language === 'hindi' ? 'ब्लड प्रेशर' : 'Blood Pressure',
          value: record.patient_details.blood_pressure
        });
      }
      
      if (record.patient_details.heart_rate) {
        vitals.push({
          label: language === 'hindi' ? 'हृदय गति' : 'Heart Rate',
          value: record.patient_details.heart_rate
        });
      }
    }
    
    // Check pregnancy details for ANC visits
    if (record.pregnancy_details) {
      if (record.pregnancy_details.blood_pressure) {
        vitals.push({
          label: language === 'hindi' ? 'ब्लड प्रेशर' : 'Blood Pressure',
          value: record.pregnancy_details.blood_pressure
        });
      }
      
      if (record.pregnancy_details.weight) {
        vitals.push({
          label: language === 'hindi' ? 'वजन' : 'Weight',
          value: record.pregnancy_details.weight
        });
      }
      
      if (record.pregnancy_details.hemoglobin) {
        vitals.push({
          label: language === 'hindi' ? 'हीमोग्लोबिन' : 'Hemoglobin',
          value: record.pregnancy_details.hemoglobin
        });
      }
    }
    
    // Check treatment details
    if (record.treatment_details?.current_weight) {
      vitals.push({
        label: language === 'hindi' ? 'वर्तमान वजन' : 'Current Weight',
        value: record.treatment_details.current_weight
      });
    }
    
    return vitals;
  };

  const vitals = extractVitals();

  return (
    <div className="vitals-tab">
      <h3 className={`tab-title ${getCurrentLanguageClass()}`}>
        ❤️ {language === 'hindi' ? 'महत्वपूर्ण संकेत' : 'Vital Signs'}
      </h3>
      
      {vitals.length > 0 ? (
        <div className="vitals-grid">
          {vitals.map((vital, index) => (
            <div key={index} className="vital-card">
              <div className="vital-label">{vital.label}</div>
              <div className="vital-value">{vital.value}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-vitals">
          <div className="no-vitals-message">
            <span className="no-vitals-icon">🩺</span>
            <p className={getCurrentLanguageClass()}>
              {language === 'hindi' 
                ? 'कोई महत्वपूर्ण संकेत रिकॉर्ड नहीं किए गए' 
                : 'No vital signs recorded'
              }
            </p>
            <small className={getCurrentLanguageClass()}>
              {language === 'hindi'
                ? 'तापमान, ब्लड प्रेशर या अन्य संकेत ऑडियो में शामिल करें'
                : 'Include temperature, blood pressure or other signs in audio'
              }
            </small>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecordViewer;