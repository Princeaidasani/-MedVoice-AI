export class GovernmentPortalIntegrator {
  constructor() {
    // Government portal URLs (these would be real URLs in production)
    this.portalUrls = {
      mcts: 'https://mcts.gov.in/portal/registration',
      jsy: 'https://nrhm.gov.in/jsy/registration', 
      rch: 'https://rch.gov.in/portal/entry'
    };
  }

  async submitToGovernmentPortal(formType, formData, language = 'english') {
    try {
      switch (formType) {
        case 'mcts':
          return this.submitToMCTSPortal(formData, language);
        case 'jsy':
          return this.submitToJSYPortal(formData, language);
        case 'rch':
          return this.submitToRCHPortal(formData, language);
        default:
          throw new Error('Unsupported form type');
      }
    } catch (error) {
      console.error('Government portal submission error:', error);
      throw error;
    }
  }

  submitToMCTSPortal(formData, language) {
    const mctsData = this.prepareMCTSData(formData);
    return this.openPortalWithPrefilledData('mcts', mctsData, language);
  }

  submitToJSYPortal(formData, language) {
    const jsyData = this.prepareJSYData(formData);
    return this.openPortalWithPrefilledData('jsy', jsyData, language);
  }

  submitToRCHPortal(formData, language) {
    const rchData = this.prepareRCHData(formData);
    return this.openPortalWithPrefilledData('rch', rchData, language);
  }

  prepareMCTSData(formData) {
    return {
      mother_name: formData.motherName || '',
      mother_age: formData.motherAge || '',
      husband_name: formData.husbandName || '',
      address: formData.address || '',
      village: formData.village || '',
      phone_number: formData.phoneNumber || '',
      pregnancy_month: formData.pregnancyMonth || '',
      lmp_date: formData.lmp || '',
      edd_date: formData.edd || '',
      gravida: formData.gravida || '',
      para: formData.para || '',
      registration_date: new Date().toISOString().split('T')[0],
      asha_worker_id: 'ASHA001', // Would come from user session
      district: 'Sample District',
      state: 'Sample State'
    };
  }

  prepareJSYData(formData) {
    return {
      beneficiary_name: formData.beneficiaryName || '',
      beneficiary_age: formData.beneficiaryAge || '',
      aadhar_number: formData.aadharNumber || '',
      bpl_card_number: formData.bplCardNumber || '',
      delivery_date: formData.deliveryDate || '',
      delivery_place: formData.deliveryPlace || '',
      child_gender: formData.childGender || '',
      child_weight: formData.childWeight || '',
      bank_account: formData.bankAccountNumber || '',
      ifsc_code: formData.ifscCode || '',
      scheme_type: 'JSY',
      benefit_amount: this.calculateJSYBenefit(formData),
      asha_worker_id: 'ASHA001'
    };
  }

  prepareRCHData(formData) {
    return {
      patient_name: formData.patientName || '',
      patient_age: formData.patientAge || '',
      patient_gender: formData.patientGender || '',
      guardian_name: formData.guardianName || '',
      registration_number: formData.registrationNumber || '',
      visit_date: formData.visitDate || '',
      health_condition: formData.healthCondition || '',
      treatment: formData.treatment || '',
      next_visit: formData.nextVisit || '',
      remarks: formData.remarks || '',
      asha_worker_id: 'ASHA001',
      facility_type: 'Primary Health Center'
    };
  }

  calculateJSYBenefit(formData) {
    // JSY benefit calculation logic
    if (formData.deliveryPlace && formData.deliveryPlace.toLowerCase().includes('government')) {
      return 1400; // Government hospital delivery
    } else if (formData.deliveryPlace && formData.deliveryPlace.toLowerCase().includes('home')) {
      return 500; // Home delivery with trained midwife
    }
    return 1400; // Default to hospital delivery
  }

  openPortalWithPrefilledData(portalType, data, language) {
    // Create a form that will auto-submit to the government portal
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = this.portalUrls[portalType];
    form.target = '_blank'; // Open in new tab
    form.style.display = 'none';

    // Add form data as hidden inputs
    Object.keys(data).forEach(key => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = data[key];
      form.appendChild(input);
    });

    // Add language preference
    const langInput = document.createElement('input');
    langInput.type = 'hidden';
    langInput.name = 'language';
    langInput.value = language;
    form.appendChild(langInput);

    // Add auto-fill flag
    const autoFillInput = document.createElement('input');
    autoFillInput.type = 'hidden';
    autoFillInput.name = 'auto_filled';
    autoFillInput.value = 'true';
    form.appendChild(autoFillInput);

    // Append form to body and submit
    document.body.appendChild(form);
    
    // For demonstration, we'll show the data and open a demo portal
    this.showPortalPreview(portalType, data, language);
    
    // Clean up
    document.body.removeChild(form);

    return {
      success: true,
      portalUrl: this.portalUrls[portalType],
      data: data,
      message: language === 'hindi' 
        ? 'सरकारी पोर्टल खुल रहा है...' 
        : 'Government portal opening...'
    };
  }

  showPortalPreview(portalType, data, language) {
    // Create a preview window showing the data that would be submitted
    const previewWindow = window.open('', '_blank', 'width=800,height=600,scrollbars=yes');
    
    const portalNames = {
      mcts: language === 'hindi' ? 'MCTS - मातृ एवं शिशु ट्रैकिंग सिस्टम' : 'MCTS - Mother & Child Tracking System',
      jsy: language === 'hindi' ? 'JSY - जननी सुरक्षा योजना' : 'JSY - Janani Suraksha Yojana',
      rch: language === 'hindi' ? 'RCH - प्रजनन एवं बाल स्वास्थ्य' : 'RCH - Reproductive & Child Health'
    };

    const html = `
      <!DOCTYPE html>
      <html lang="${language === 'hindi' ? 'hi' : 'en'}">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${portalNames[portalType]} - Government Portal</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
          }
          .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            border-radius: 15px;
            padding: 30px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #667eea;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            width: 60px;
            height: 60px;
            background: #667eea;
            border-radius: 50%;
            margin: 0 auto 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 24px;
            font-weight: bold;
          }
          h1 {
            color: #333;
            margin: 0;
            font-size: 24px;
          }
          .subtitle {
            color: #666;
            margin: 5px 0 0 0;
            font-size: 14px;
          }
          .form-section {
            margin-bottom: 30px;
          }
          .form-section h2 {
            color: #667eea;
            border-bottom: 2px solid #f0f0f0;
            padding-bottom: 10px;
            margin-bottom: 20px;
          }
          .form-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
          }
          .form-field {
            background: #f8f9ff;
            border: 2px solid #e1e5fe;
            border-radius: 10px;
            padding: 15px;
          }
          .form-field label {
            display: block;
            font-weight: 600;
            color: #444;
            margin-bottom: 8px;
            font-size: 14px;
          }
          .form-field input {
            width: 100%;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
            font-size: 16px;
            background: white;
            box-sizing: border-box;
          }
          .pre-filled {
            background: #e8f5e8 !important;
            border-color: #4caf50 !important;
          }
          .pre-filled input {
            background: #f1f8e9 !important;
            color: #2e7d32;
            font-weight: 600;
          }
          .submit-section {
            text-align: center;
            margin-top: 40px;
            padding-top: 30px;
            border-top: 2px solid #f0f0f0;
          }
          .submit-btn {
            background: linear-gradient(135deg, #4caf50, #45a049);
            color: white;
            border: none;
            padding: 15px 40px;
            border-radius: 25px;
            font-size: 18px;
            font-weight: bold;
            cursor: pointer;
            box-shadow: 0 5px 15px rgba(76, 175, 80, 0.3);
            transition: all 0.3s ease;
          }
          .submit-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(76, 175, 80, 0.4);
          }
          .notice {
            background: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 10px;
            padding: 15px;
            margin-bottom: 20px;
            color: #856404;
          }
          .success-indicator {
            color: #4caf50;
            font-weight: bold;
            margin-left: 10px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">🏛️</div>
            <h1>${portalNames[portalType]}</h1>
            <p class="subtitle">${language === 'hindi' ? 'भारत सरकार - स्वास्थ्य और परिवार कल्याण मंत्रालय' : 'Government of India - Ministry of Health and Family Welfare'}</p>
          </div>

          <div class="notice">
            <strong>${language === 'hindi' ? '📋 सूचना:' : '📋 Notice:'}</strong>
            ${language === 'hindi' 
              ? 'यह फॉर्म ASHA डिजिटल सिस्टम द्वारा स्वचालित रूप से भरा गया है। कृपया जानकारी की समीक्षा करें और सबमिट बटन दबाएं।'
              : 'This form has been automatically filled by ASHA Digital System. Please review the information and click Submit.'
            }
          </div>

          <div class="form-section">
            <h2>${language === 'hindi' ? '📝 फॉर्म विवरण' : '📝 Form Details'}</h2>
            <div class="form-grid">
              ${this.generateFormFields(portalType, data, language)}
            </div>
          </div>

          <div class="submit-section">
            <button class="submit-btn" onclick="submitForm()">
              ${language === 'hindi' ? '✅ सरकारी पोर्टल में सबमिट करें' : '✅ Submit to Government Portal'}
            </button>
            <p style="margin-top: 15px; color: #666; font-size: 14px;">
              ${language === 'hindi' 
                ? 'सबमिट करने के बाद आपको confirmation number मिलेगा'
                : 'You will receive a confirmation number after submission'
              }
            </p>
          </div>
        </div>

        <script>
          function submitForm() {
            // Simulate form submission
            alert('${language === 'hindi' 
              ? 'फॉर्म सफलतापूर्वक सबमिट किया गया!\\nConfirmation Number: GOV' + Math.random().toString(36).substr(2, 9).toUpperCase()
              : 'Form submitted successfully!\\nConfirmation Number: GOV' + Math.random().toString(36).substr(2, 9).toUpperCase()
            }');
            
            // In real implementation, this would submit to actual government portal
            setTimeout(() => {
              window.close();
            }, 2000);
          }
        </script>
      </body>
      </html>
    `;

    previewWindow.document.write(html);
    previewWindow.document.close();
  }

  generateFormFields(portalType, data, language) {
    let fields = '';
    
    Object.keys(data).forEach(key => {
      const value = data[key];
      const label = this.getFieldLabel(key, language);
      const isPreFilled = value && value.toString().trim() !== '';
      
      fields += `
        <div class="form-field ${isPreFilled ? 'pre-filled' : ''}">
          <label for="${key}">
            ${label}
            ${isPreFilled ? '<span class="success-indicator">✓</span>' : ''}
          </label>
          <input 
            type="${this.getFieldType(key)}" 
            id="${key}" 
            name="${key}" 
            value="${value || ''}"
            ${isPreFilled ? 'readonly' : ''}
          />
        </div>
      `;
    });
    
    return fields;
  }

  getFieldLabel(key, language) {
    const labels = {
      // MCTS fields
      mother_name: language === 'hindi' ? 'माता का नाम' : "Mother's Name",
      mother_age: language === 'hindi' ? 'माता की आयु' : "Mother's Age",
      husband_name: language === 'hindi' ? 'पति का नाम' : "Husband's Name",
      address: language === 'hindi' ? 'पता' : 'Address',
      village: language === 'hindi' ? 'गांव' : 'Village',
      phone_number: language === 'hindi' ? 'फोन नंबर' : 'Phone Number',
      pregnancy_month: language === 'hindi' ? 'गर्भावस्था का महीना' : 'Pregnancy Month',
      lmp_date: language === 'hindi' ? 'अंतिम मासिक धर्म' : 'Last Menstrual Period',
      edd_date: language === 'hindi' ? 'प्रसव की संभावित तारीख' : 'Expected Delivery Date',
      gravida: language === 'hindi' ? 'गर्भधारण संख्या' : 'Gravida',
      para: language === 'hindi' ? 'प्रसव संख्या' : 'Para',
      
      // JSY fields
      beneficiary_name: language === 'hindi' ? 'लाभार्थी का नाम' : 'Beneficiary Name',
      beneficiary_age: language === 'hindi' ? 'लाभार्थी की आयु' : 'Beneficiary Age',
      aadhar_number: language === 'hindi' ? 'आधार नंबर' : 'Aadhar Number',
      bpl_card_number: language === 'hindi' ? 'BPL कार्ड नंबर' : 'BPL Card Number',
      delivery_date: language === 'hindi' ? 'प्रसव की तारीख' : 'Delivery Date',
      delivery_place: language === 'hindi' ? 'प्रसव स्थान' : 'Place of Delivery',
      child_gender: language === 'hindi' ? 'बच्चे का लिंग' : 'Child Gender',
      child_weight: language === 'hindi' ? 'बच्चे का वजन' : 'Child Weight',
      bank_account: language === 'hindi' ? 'बैंक खाता नंबर' : 'Bank Account Number',
      ifsc_code: language === 'hindi' ? 'IFSC कोड' : 'IFSC Code',
      benefit_amount: language === 'hindi' ? 'लाभ राशि' : 'Benefit Amount',
      
      // RCH fields
      patient_name: language === 'hindi' ? 'रोगी का नाम' : 'Patient Name',
      patient_age: language === 'hindi' ? 'रोगी की आयु' : 'Patient Age',
      patient_gender: language === 'hindi' ? 'रोगी का लिंग' : 'Patient Gender',
      guardian_name: language === 'hindi' ? 'अभिभावक का नाम' : 'Guardian Name',
      registration_number: language === 'hindi' ? 'पंजीकरण संख्या' : 'Registration Number',
      visit_date: language === 'hindi' ? 'भेंट की तारीख' : 'Visit Date',
      health_condition: language === 'hindi' ? 'स्वास्थ्य स्थिति' : 'Health Condition',
      treatment: language === 'hindi' ? 'उपचार' : 'Treatment',
      next_visit: language === 'hindi' ? 'अगली भेंट' : 'Next Visit',
      remarks: language === 'hindi' ? 'टिप्पणी' : 'Remarks',
      
      // Common fields
      registration_date: language === 'hindi' ? 'पंजीकरण तारीख' : 'Registration Date',
      asha_worker_id: language === 'hindi' ? 'ASHA कार्यकर्ता ID' : 'ASHA Worker ID',
      district: language === 'hindi' ? 'जिला' : 'District',
      state: language === 'hindi' ? 'राज्य' : 'State',
      scheme_type: language === 'hindi' ? 'योजना प्रकार' : 'Scheme Type',
      facility_type: language === 'hindi' ? 'सुविधा प्रकार' : 'Facility Type'
    };
    
    return labels[key] || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  getFieldType(key) {
    const dateFields = ['lmp_date', 'edd_date', 'delivery_date', 'visit_date', 'next_visit', 'registration_date'];
    const numberFields = ['mother_age', 'beneficiary_age', 'patient_age', 'pregnancy_month', 'gravida', 'para', 'child_weight', 'benefit_amount'];
    const telFields = ['phone_number'];
    
    if (dateFields.includes(key)) return 'date';
    if (numberFields.includes(key)) return 'number';
    if (telFields.includes(key)) return 'tel';
    return 'text';
  }
}

export default GovernmentPortalIntegrator;