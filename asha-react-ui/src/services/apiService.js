/**
 * API Service for ASHA Digital Assistant
 * Handles communication with Python backend for audio processing
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  /**
   * Process audio file through the backend
   * @param {Blob} audioBlob - The audio file to process
   * @param {string} formType - Type of medical form
   * @param {string} language - Language preference
   * @returns {Promise<Object>} - Processed medical record
   */
  async processAudio(audioBlob, formType, language) {
    console.log('🎵 Starting audio processing...');
    console.log('Audio blob size:', audioBlob.size);
    console.log('Audio blob type:', audioBlob.type);
    console.log('Form type:', formType);
    console.log('Language:', language);
    
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio.wav');
      formData.append('form_type', formType);
      formData.append('language', language);

      console.log('📤 Sending request to:', `${this.baseURL}/api/process-audio`);
      
      const response = await fetch(`${this.baseURL}/api/process-audio`, {
        method: 'POST',
        body: formData,
      });

      console.log('📥 Response status:', response.status);
      console.log('📥 Response ok:', response.ok);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Successfully processed audio:', result);
      return result;
    } catch (error) {
      console.error('❌ Error processing audio:', error);
      console.log('🔄 Falling back to mock data...');
      
      // Return mock data for development/demo purposes
      return this.getMockResponse(formType, language);
    }
  }

  /**
   * Get all medical records
   * @returns {Promise<Array>} - Array of medical records
   */
  async getRecords() {
    try {
      console.log('📥 Fetching records from:', `${this.baseURL}/api/records`);
      const response = await fetch(`${this.baseURL}/api/records`);
      
      console.log('📥 Response status:', response.status);
      console.log('📥 Response ok:', response.ok);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const records = await response.json();
      console.log('📥 Received records:', records);
      console.log('📥 Number of records:', records.length);
      return records;
    } catch (error) {
      console.error('❌ Error fetching records:', error);
      console.log('🔄 Falling back to mock records');
      const mockRecords = this.getMockRecords();
      console.log('🔄 Mock records:', mockRecords);
      return mockRecords;
    }
  }

  /**
   * Get records by form type
   * @param {string} formType - Type of medical form
   * @returns {Promise<Array>} - Filtered records
   */
  async getRecordsByType(formType) {
    try {
      const response = await fetch(`${this.baseURL}/api/records?type=${formType}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const records = await response.json();
      return records;
    } catch (error) {
      console.error('Error fetching records by type:', error);
      return this.getMockRecords().filter(record => 
        record.form_type.toLowerCase().includes(formType.replace('_', ' '))
      );
    }
  }

  /**
   * Get records by date range
   * @param {string} startDate - Start date (YYYY-MM-DD)
   * @param {string} endDate - End date (YYYY-MM-DD)
   * @returns {Promise<Array>} - Filtered records
   */
  async getRecordsByDateRange(startDate, endDate) {
    try {
      const response = await fetch(
        `${this.baseURL}/api/records?start_date=${startDate}&end_date=${endDate}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const records = await response.json();
      return records;
    } catch (error) {
      console.error('Error fetching records by date:', error);
      return this.getMockRecords();
    }
  }

  /**
   * Get statistics
   * @returns {Promise<Object>} - Statistics data
   */
  async getStatistics() {
    try {
      const response = await fetch(`${this.baseURL}/api/statistics`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const stats = await response.json();
      return stats;
    } catch (error) {
      console.error('Error fetching statistics:', error);
      return this.getMockStatistics();
    }
  }

  /**
   * Delete a record
   * @param {string} recordId - ID of the record to delete
   * @returns {Promise<boolean>} - Success status
   */
  async deleteRecord(recordId) {
    try {
      const response = await fetch(`${this.baseURL}/api/records/${recordId}`, {
        method: 'DELETE',
      });

      return response.ok;
    } catch (error) {
      console.error('Error deleting record:', error);
      return false;
    }
  }

  /**
   * Save a processed record to the database
   * @param {Object} record - The processed medical record to save
   * @returns {Promise<Object>} - Saved record with database ID
   */
  async saveRecord(record) {
    try {
      console.log('💾 Saving record to database...', record);
      
      const response = await fetch(`${this.baseURL}/api/records`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(record),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const savedRecord = await response.json();
      console.log('✅ Record saved successfully:', savedRecord);
      return savedRecord;
    } catch (error) {
      console.error('❌ Error saving record:', error);
      
      // For development, simulate a successful save
      const mockSavedRecord = {
        ...record,
        id: 'mock_' + Date.now(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      console.log('🔄 Using mock save for development:', mockSavedRecord);
      return mockSavedRecord;
    }
  }

  /**
   * Mock response for development
   */
  getMockResponse(formType, language) {
    const mockResponses = {
      patient_visit: {
        form_type: "Patient Visit Record",
        patient_details: {
          name: "Rajesh Kumar",
          age: "42",
          gender: "Male"
        },
        visit_details: {
          symptoms: ["Fever", "Headache", "Body pain"],
          vital_signs: "BP: 130/85, Temp: 101°F",
          diagnosis: "Viral fever",
          confidence_score: 0.92
        },
        treatment: {
          medicines_given: ["Paracetamol 500mg"],
          referral_needed: "No",
          follow_up: "3 days"
        },
        confidence_score: 0.92,
        database_id: "mock_" + Date.now()
      },
      anc_visit: {
        form_type: "ANC Visit Record",
        patient_details: {
          name: "Priya Sharma",
          age: "26",
          gender: "Female"
        },
        pregnancy_details: {
          pregnancy_week: "28 weeks",
          weight: "58 kg",
          blood_pressure: "120/80",
          hemoglobin: "9.5 g/dL",
          complications: []
        },
        treatment: {
          supplements_given: ["Iron tablets", "Folic acid"],
          next_visit: "4 weeks",
          referral_needed: "No"
        },
        confidence_score: 0.89,
        database_id: "mock_" + Date.now()
      },
      immunization: {
        form_type: "Child Immunization Record",
        child_details: {
          name: "Ananya",
          age_months: "6",
          gender: "Female"
        },
        vaccination_details: {
          vaccines_given_today: ["DPT-3", "OPV-3", "Hepatitis B"],
          next_vaccination_date: "9 months (Measles)",
          side_effects_reported: [],
          weight: "7.2 kg"
        },
        confidence_score: 0.95,
        database_id: "mock_" + Date.now()
      },
      tb_followup: {
        form_type: "TB Follow-up Record",
        patient_details: {
          name: "Suresh Patel",
          age: "35",
          gender: "Male"
        },
        treatment_details: {
          treatment_month: "4",
          dots_compliance: "Regular",
          symptoms_improvement: "Good",
          current_weight: "55 kg",
          side_effects: []
        },
        confidence_score: 0.87,
        database_id: "mock_" + Date.now()
      },
      village_survey: {
        form_type: "Village Health Survey",
        survey_details: {
          households_visited: 30,
          population_surveyed: 150,
          survey_date: new Date().toISOString().split('T')[0]
        },
        health_findings: {
          pregnant_women_identified: 4,
          children_needing_vaccination: 12,
          common_health_issues: ["Fever (8 cases)", "Diarrhea (6 children)"]
        },
        environmental_health: {
          sanitation_issues: ["Dirty water in 20 houses", "Poor drainage"]
        },
        confidence_score: 0.84,
        database_id: "mock_" + Date.now()
      },
      medicine_distribution: {
        form_type: "Medicine Distribution Record",
        distribution_details: {
          total_beneficiaries: 25,
          distribution_date: new Date().toISOString().split('T')[0],
          medicines_distributed: [
            "Paracetamol (15 patients)",
            "ORS (8 patients)", 
            "Iron tablets (6 pregnant women)",
            "Zinc tablets (4 children)"
          ]
        },
        stock_status: {
          remaining_stock: {
            "Paracetamol": "50 tablets",
            "ORS": "20 packets",
            "Iron tablets": "100 tablets"
          },
          additional_stock_needed: "Zinc tablets needed urgently"
        },
        confidence_score: 0.91,
        database_id: "mock_" + Date.now()
      }
    };

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockResponses[formType] || mockResponses.patient_visit);
      }, 2000); // Simulate processing delay
    });
  }

  /**
   * Mock records for development
   */
  getMockRecords() {
    return [
      {
        id: "1",
        form_type: "Patient Visit Record",
        patient_name: "Rajesh Kumar",
        patient_age: "42",
        patient_gender: "Male",
        created_at: "2025-10-02T10:30:00Z",
        confidence_score: 0.92,
        language: "english",
        record_data: {
          symptoms: ["Fever", "Headache"],
          diagnosis: "Viral fever"
        },
        transcript: "Patient Rajesh Kumar, 42 year old male, fever for 3 days..."
      },
      {
        id: "2",
        form_type: "ANC Visit Record",
        patient_name: "Priya Sharma",
        patient_age: "26",
        patient_gender: "Female",
        created_at: "2025-10-02T09:15:00Z",
        confidence_score: 0.89,
        language: "hindi",
        record_data: {
          pregnancy_week: "28 weeks",
          weight: "58 kg"
        },
        transcript: "ANC विज़िट प्रिया शर्मा, 26 साल, 28 सप्ताह गर्भवती..."
      },
      {
        id: "3",
        form_type: "Child Immunization Record",
        patient_name: "Ananya",
        patient_age: "6 months",
        patient_gender: "Female",
        created_at: "2025-10-01T14:20:00Z",
        confidence_score: 0.95,
        language: "bilingual",
        record_data: {
          vaccines_given: ["DPT-3", "OPV-3"],
          weight: "7.2 kg"
        },
        transcript: "Baby Ananya, 6 months old, gave DPT third dose..."
      }
    ];
  }

  /**
   * Mock statistics for development
   */
  getMockStatistics() {
    return {
      total_records: 156,
      records_by_form_type: {
        "Patient Visit Record": 45,
        "ANC Visit Record": 32,
        "Child Immunization Record": 28,
        "TB Follow-up Record": 18,
        "Village Health Survey": 21,
        "Medicine Distribution Record": 12
      },
      records_by_language: {
        "english": 68,
        "hindi": 54,
        "bilingual": 34
      },
      last_updated: "2025-10-02T15:30:00Z",
      average_confidence: 0.89,
      records_this_week: 23,
      records_this_month: 87
    };
  }

  /**
   * Check if backend is available
   * @returns {Promise<boolean>} - Backend availability status
   */
  async checkBackendHealth() {
    try {
      const response = await fetch(`${this.baseURL}/api/health`, {
        method: 'GET',
        timeout: 5000
      });
      return response.ok;
    } catch (error) {
      console.warn('Backend not available, using mock data');
      return false;
    }
  }
}

// Export singleton instance
const apiService = new ApiService();
export default apiService;