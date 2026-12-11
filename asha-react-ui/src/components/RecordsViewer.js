import React, { useState, useEffect } from 'react';
import { FaSearch, FaFilter, FaCalendar, FaDownload, FaEye, FaTrash, FaSync } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { useLanguage } from './LanguageProvider';
import RecordViewer from './RecordViewer';
import apiService from '../services/apiService';
import './RecordsViewer.css';

const RecordsViewer = ({ language }) => {
  const { t, getCurrentLanguageClass } = useLanguage();
  
  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formTypeFilter, setFormTypeFilter] = useState('all');
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });
  const [sortBy, setSortBy] = useState('date_desc');

  const formTypes = [
    { value: 'all', label: language === 'hindi' ? 'सभी' : 'All' },
    { value: 'Patient Visit Record', label: t('patient_visit') },
    { value: 'ANC Visit Record', label: t('anc_visit') },
    { value: 'Child Immunization Record', label: t('immunization') },
    { value: 'TB Follow-up Record', label: t('tb_followup') },
    { value: 'Village Health Survey', label: t('village_survey') },
    { value: 'Medicine Distribution Record', label: t('medicine_distribution') }
  ];

  const sortOptions = [
    { value: 'date_desc', label: language === 'hindi' ? 'नवीनतम पहले' : 'Newest First' },
    { value: 'date_asc', label: language === 'hindi' ? 'पुराने पहले' : 'Oldest First' },
    { value: 'name_asc', label: language === 'hindi' ? 'नाम (A-Z)' : 'Name (A-Z)' },
    { value: 'confidence_desc', label: language === 'hindi' ? 'उच्च सटीकता' : 'High Accuracy' }
  ];

  useEffect(() => {
    loadRecords();
  }, []);

  useEffect(() => {
    filterAndSortRecords();
  }, [records, searchQuery, formTypeFilter, dateRange, sortBy]);

  // Listen for record save events
  useEffect(() => {
    const handleRecordSaved = () => {
      console.log('📥 Received record saved event, refreshing records...');
      loadRecords();
    };

    // Listen for custom event
    window.addEventListener('recordSaved', handleRecordSaved);
    
    // Also listen for localStorage changes (fallback)
    const handleStorageChange = (e) => {
      if (e.key === 'asha-records-refresh') {
        console.log('📥 Storage change detected, refreshing records...');
        loadRecords();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('recordSaved', handleRecordSaved);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const loadRecords = async () => {
    try {
      console.log('🔄 RecordsViewer: Loading records...');
      setLoading(true);
      const data = await apiService.getRecords();
      console.log('📋 RecordsViewer: Received records:', data);
      console.log('📋 RecordsViewer: Number of records:', data?.length || 0);
      console.log('📋 RecordsViewer: First record sample:', data?.[0]);
      setRecords(data);
    } catch (error) {
      console.error('❌ RecordsViewer: Error loading records:', error);
      toast.error(language === 'hindi' ? 'रिकॉर्ड लोड नहीं हो सके' : 'Failed to load records');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortRecords = () => {
    console.log('🔍 RecordsViewer: Filtering records...');
    console.log('🔍 Total records before filtering:', records.length);
    console.log('🔍 Search query:', searchQuery);
    console.log('🔍 Form type filter:', formTypeFilter);
    console.log('🔍 Date range:', dateRange);
    
    let filtered = [...records];

    // Temporarily disable all filters for debugging
    console.log('🐛 DEBUG: Bypassing all filters for testing');
    /*
    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(record =>
        record.patient_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.form_type?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      console.log('🔍 After search filter:', filtered.length);
    }

    // Form type filter
    if (formTypeFilter !== 'all') {
      filtered = filtered.filter(record => record.form_type === formTypeFilter);
      console.log('🔍 After form type filter:', filtered.length);
    }

    // Date range filter
    if (dateRange.start && dateRange.end) {
      filtered = filtered.filter(record => {
        const recordDate = new Date(record.created_at).toDateString();
        const startDate = new Date(dateRange.start).toDateString();
        const endDate = new Date(dateRange.end).toDateString();
        return recordDate >= startDate && recordDate <= endDate;
      });
      console.log('🔍 After date range filter:', filtered.length);
    }
    */

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date_desc':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'date_asc':
          return new Date(a.created_at) - new Date(b.created_at);
        case 'name_asc':
          return a.patient_name.localeCompare(b.patient_name);
        case 'confidence_desc':
          return b.confidence_score - a.confidence_score;
        default:
          return 0;
      }
    });

    console.log('🔍 Final filtered records:', filtered.length);
    console.log('🔍 Final filtered records sample:', filtered[0]);
    setFilteredRecords(filtered);
  };

  const handleDeleteRecord = async (recordId) => {
    if (window.confirm(language === 'hindi' ? 'क्या आप वाकई इस रिकॉर्ड को हटाना चाहते हैं?' : 'Are you sure you want to delete this record?')) {
      try {
        const success = await apiService.deleteRecord(recordId);
        if (success) {
          setRecords(records.filter(r => r.id !== recordId));
          toast.success(language === 'hindi' ? 'रिकॉर्ड हटा दिया गया' : 'Record deleted');
        } else {
          toast.error(language === 'hindi' ? 'रिकॉर्ड हटाने में त्रुटि' : 'Failed to delete record');
        }
      } catch (error) {
        toast.error(language === 'hindi' ? 'रिकॉर्ड हटाने में त्रुटि' : 'Failed to delete record');
      }
    }
  };

  const exportRecords = () => {
    const dataStr = JSON.stringify(filteredRecords, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `asha_records_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();

    toast.success(language === 'hindi' ? 'रिकॉर्ड एक्सपोर्ट हो गए' : 'Records exported');
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFormTypeFilter('all');
    setDateRange({ start: '', end: '' });
    setSortBy('date_desc');
  };

  const refreshRecords = async () => {
    console.log('🔄 Manual refresh triggered');
    await loadRecords();
    toast.success(language === 'hindi' ? 'रिकॉर्ड रिफ्रेश हो गए' : 'Records refreshed');
  };

  if (loading) {
    return (
      <div className="records-viewer loading-state">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p className={getCurrentLanguageClass()}>
            {language === 'hindi' ? 'रिकॉर्ड लोड हो रहे हैं...' : 'Loading records...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="records-viewer fade-in">
      {/* Header */}
      <div className="records-header">
        <h2 className={`heading-2 ${getCurrentLanguageClass()}`}>
          📋 {language === 'hindi' ? 'मेडिकल रिकॉर्ड' : 'Medical Records'}
        </h2>
        <p className="records-subtitle">
          {language === 'hindi' 
            ? `कुल ${filteredRecords.length} रिकॉर्ड मिले`
            : `Found ${filteredRecords.length} records`
          }
        </p>
      </div>

      {/* Filters */}
      <div className="filters-section card">
        <div className="filters-header">
          <h3 className={`filters-title ${getCurrentLanguageClass()}`}>
            🔍 {language === 'hindi' ? 'खोज और फ़िल्टर' : 'Search & Filter'}
          </h3>
          <div className="filter-actions">
            <button onClick={refreshRecords} className="btn btn-outline">
              <FaSync />
              {language === 'hindi' ? 'रिफ्रेश' : 'Refresh'}
            </button>
            <button onClick={clearFilters} className="btn btn-outline">
              {language === 'hindi' ? 'फ़िल्टर साफ़ करें' : 'Clear Filters'}
            </button>
            <button onClick={exportRecords} className="btn btn-primary">
              <FaDownload />
              {language === 'hindi' ? 'एक्सपोर्ट' : 'Export'}
            </button>
          </div>
        </div>

        <div className="filters-grid">
          {/* Search */}
          <div className="filter-group">
            <label className="filter-label">
              <FaSearch />
              {language === 'hindi' ? 'मरीज़ का नाम खोजें' : 'Search Patient Name'}
            </label>
            <input
              type="text"
              className="form-input"
              placeholder={language === 'hindi' ? 'नाम टाइप करें...' : 'Type name...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Form Type Filter */}
          <div className="filter-group">
            <label className="filter-label">
              <FaFilter />
              {language === 'hindi' ? 'फॉर्म प्रकार' : 'Form Type'}
            </label>
            <select
              className="form-select"
              value={formTypeFilter}
              onChange={(e) => setFormTypeFilter(e.target.value)}
            >
              {formTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Date Range */}
          <div className="filter-group">
            <label className="filter-label">
              <FaCalendar />
              {language === 'hindi' ? 'दिनांक से' : 'From Date'}
            </label>
            <input
              type="date"
              className="form-input"
              value={dateRange.start}
              onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
            />
          </div>

          <div className="filter-group">
            <label className="filter-label">
              <FaCalendar />
              {language === 'hindi' ? 'दिनांक तक' : 'To Date'}
            </label>
            <input
              type="date"
              className="form-input"
              value={dateRange.end}
              onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
            />
          </div>

          {/* Sort */}
          <div className="filter-group">
            <label className="filter-label">
              {language === 'hindi' ? 'क्रम' : 'Sort By'}
            </label>
            <select
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Records List */}
      <div className="records-content">
        {filteredRecords.length === 0 ? (
          <div className="no-records">
            <div className="no-records-icon">📭</div>
            <h3 className={getCurrentLanguageClass()}>
              {language === 'hindi' ? 'कोई रिकॉर्ड नहीं मिला' : 'No Records Found'}
            </h3>
            <p>
              {language === 'hindi' 
                ? 'अपने फ़िल्टर बदलें या नई रिकॉर्डिंग करें'
                : 'Try adjusting your filters or create a new recording'
              }
            </p>
          </div>
        ) : (
          <div className="records-grid">
            <AnimatePresence>
              {filteredRecords.map((record, index) => (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  className="record-card"
                >
                  <div className="record-card-header">
                    <div className="record-type-badge">
                      {record.form_type}
                    </div>
                    <div className="record-actions">
                      <button
                        onClick={() => setSelectedRecord(record)}
                        className="action-btn view-btn"
                        title={language === 'hindi' ? 'देखें' : 'View'}
                      >
                        <FaEye />
                      </button>
                      <button
                        onClick={() => handleDeleteRecord(record.id)}
                        className="action-btn delete-btn"
                        title={language === 'hindi' ? 'हटाएं' : 'Delete'}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>

                  <div className="record-card-content">
                    <h4 className={`patient-name ${getCurrentLanguageClass()}`}>
                      👤 {record.patient_name}
                    </h4>
                    
                    <div className="record-meta">
                      <div className="meta-row">
                        <span className="meta-label">
                          {language === 'hindi' ? 'उम्र' : 'Age'}:
                        </span>
                        <span className="meta-value">{record.patient_age}</span>
                      </div>
                      
                      <div className="meta-row">
                        <span className="meta-label">
                          {language === 'hindi' ? 'लिंग' : 'Gender'}:
                        </span>
                        <span className="meta-value">{record.patient_gender}</span>
                      </div>
                      
                      <div className="meta-row">
                        <span className="meta-label">
                          {language === 'hindi' ? 'दिनांक' : 'Date'}:
                        </span>
                        <span className="meta-value">
                          {new Date(record.created_at).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      
                      <div className="meta-row">
                        <span className="meta-label">
                          {language === 'hindi' ? 'भाषा' : 'Language'}:
                        </span>
                        <span className="meta-value">{record.language}</span>
                      </div>
                    </div>

                    <div className="confidence-indicator">
                      <div className="confidence-bar">
                        <div 
                          className="confidence-fill"
                          style={{ width: `${record.confidence_score * 100}%` }}
                        ></div>
                      </div>
                      <span className="confidence-text">
                        {Math.round(record.confidence_score * 100)}% {language === 'hindi' ? 'सटीकता' : 'accuracy'}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Record Detail Modal */}
      <AnimatePresence>
        {selectedRecord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="record-modal-overlay"
            onClick={() => setSelectedRecord(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              className="record-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3 className={`modal-title ${getCurrentLanguageClass()}`}>
                  📋 {language === 'hindi' ? 'रिकॉर्ड विवरण' : 'Record Details'}
                </h3>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="modal-close"
                >
                  ✕
                </button>
              </div>
              
              <div className="modal-content">
                <RecordViewer 
                  record={selectedRecord.record_data || selectedRecord} 
                  language={language} 
                />
                
                {selectedRecord.transcript && (
                  <div className="transcript-section">
                    <h4 className={`transcript-title ${getCurrentLanguageClass()}`}>
                      📝 {language === 'hindi' ? 'ट्रांसक्रिप्ट' : 'Transcript'}
                    </h4>
                    <div className="transcript-content">
                      {selectedRecord.transcript}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RecordsViewer;