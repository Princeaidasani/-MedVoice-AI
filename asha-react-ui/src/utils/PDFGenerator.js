import jsPDF from 'jspdf';

export class PDFGenerator {
  constructor() {
    this.pdf = null;
    this.pageHeight = 297; // A4 height in mm
    this.pageWidth = 210; // A4 width in mm
    this.margin = 20;
  }

  async generateFormPDF(formType, formData, language = 'english') {
    this.pdf = new jsPDF('p', 'mm', 'a4');
    
    switch (formType) {
      case 'mcts':
        return this.generateMCTSPDF(formData, language);
      case 'jsy':
        return this.generateJSYPDF(formData, language);
      case 'rch':
        return this.generateRCHPDF(formData, language);
      default:
        throw new Error('Unsupported form type');
    }
  }

  generateMCTSPDF(data, language) {
    const isHindi = language === 'hindi';
    
    // Header
    this.addHeader('MCTS - Mother & Child Tracking System', isHindi ? 'MCTS - मातृ एवं शिशु ट्रैकिंग सिस्टम' : null);
    
    let yPosition = 60;
    
    // Form fields
    const fields = [
      { label: isHindi ? 'माता का नाम / Mother\'s Name' : 'Mother\'s Name', value: data.motherName || '', key: 'motherName' },
      { label: isHindi ? 'माता की आयु / Mother\'s Age' : 'Mother\'s Age', value: data.motherAge || '', key: 'motherAge' },
      { label: isHindi ? 'पति का नाम / Husband\'s Name' : 'Husband\'s Name', value: data.husbandName || '', key: 'husbandName' },
      { label: isHindi ? 'पता / Address' : 'Address', value: data.address || '', key: 'address' },
      { label: isHindi ? 'गांव / Village' : 'Village', value: data.village || '', key: 'village' },
      { label: isHindi ? 'फोन नंबर / Phone Number' : 'Phone Number', value: data.phoneNumber || '', key: 'phoneNumber' },
      { label: isHindi ? 'गर्भावस्था का महीना / Pregnancy Month' : 'Pregnancy Month', value: data.pregnancyMonth || '', key: 'pregnancyMonth' },
      { label: isHindi ? 'अंतिम मासिक धर्म / LMP' : 'Last Menstrual Period (LMP)', value: data.lmp || '', key: 'lmp' },
      { label: isHindi ? 'प्रसव की संभावित तारीख / EDD' : 'Expected Delivery Date (EDD)', value: data.edd || '', key: 'edd' },
      { label: isHindi ? 'गर्भधारण संख्या / Gravida' : 'Gravida', value: data.gravida || '', key: 'gravida' },
      { label: isHindi ? 'प्रसव संख्या / Para' : 'Para', value: data.para || '', key: 'para' }
    ];
    
    this.addFormFields(fields, yPosition);
    
    // Footer
    this.addFooter(isHindi);
    
    return this.pdf;
  }

  generateJSYPDF(data, language) {
    const isHindi = language === 'hindi';
    
    // Header
    this.addHeader('JSY - Janani Suraksha Yojana', isHindi ? 'JSY - जननी सुरक्षा योजना' : null);
    
    let yPosition = 60;
    
    // Form fields
    const fields = [
      { label: isHindi ? 'लाभार्थी का नाम / Beneficiary Name' : 'Beneficiary Name', value: data.beneficiaryName || '', key: 'beneficiaryName' },
      { label: isHindi ? 'लाभार्थी की आयु / Beneficiary Age' : 'Beneficiary Age', value: data.beneficiaryAge || '', key: 'beneficiaryAge' },
      { label: isHindi ? 'आधार नंबर / Aadhar Number' : 'Aadhar Number', value: data.aadharNumber || '', key: 'aadharNumber' },
      { label: isHindi ? 'BPL कार्ड नंबर / BPL Card Number' : 'BPL Card Number', value: data.bplCardNumber || '', key: 'bplCardNumber' },
      { label: isHindi ? 'प्रसव की तारीख / Delivery Date' : 'Delivery Date', value: data.deliveryDate || '', key: 'deliveryDate' },
      { label: isHindi ? 'प्रसव स्थान / Place of Delivery' : 'Place of Delivery', value: data.deliveryPlace || '', key: 'deliveryPlace' },
      { label: isHindi ? 'बच्चे का लिंग / Child Gender' : 'Child Gender', value: data.childGender || '', key: 'childGender' },
      { label: isHindi ? 'बच्चे का वजन / Child Weight' : 'Child Weight (kg)', value: data.childWeight || '', key: 'childWeight' },
      { label: isHindi ? 'बैंक खाता नंबर / Bank Account' : 'Bank Account Number', value: data.bankAccountNumber || '', key: 'bankAccountNumber' },
      { label: isHindi ? 'IFSC कोड / IFSC Code' : 'IFSC Code', value: data.ifscCode || '', key: 'ifscCode' }
    ];
    
    yPosition = this.addFormFields(fields, yPosition);
    
    // Add JSY specific information
    yPosition += 10;
    this.pdf.setFontSize(12);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(isHindi ? 'योजना की जानकारी / Scheme Information:' : 'Scheme Information:', this.margin, yPosition);
    
    yPosition += 8;
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setFontSize(10);
    const schemeInfo = isHindi 
      ? '• सरकारी अस्पताल में प्रसव: ₹1400\n• घर पर प्रसव (प्रशिक्षित दाई): ₹500\n• JSY योजना के तहत नकद सहायता'
      : '• Government Hospital Delivery: ₹1400\n• Home Delivery (Trained Midwife): ₹500\n• Cash assistance under JSY scheme';
    
    const lines = this.pdf.splitTextToSize(schemeInfo, this.pageWidth - 2 * this.margin);
    this.pdf.text(lines, this.margin, yPosition);
    
    // Footer
    this.addFooter(isHindi);
    
    return this.pdf;
  }

  generateRCHPDF(data, language) {
    const isHindi = language === 'hindi';
    
    // Header
    this.addHeader('RCH - Reproductive & Child Health', isHindi ? 'RCH - प्रजनन एवं बाल स्वास्थ्य' : null);
    
    let yPosition = 60;
    
    // Form fields
    const fields = [
      { label: isHindi ? 'रोगी का नाम / Patient Name' : 'Patient Name', value: data.patientName || '', key: 'patientName' },
      { label: isHindi ? 'रोगी की आयु / Patient Age' : 'Patient Age', value: data.patientAge || '', key: 'patientAge' },
      { label: isHindi ? 'रोगी का लिंग / Patient Gender' : 'Patient Gender', value: data.patientGender || '', key: 'patientGender' },
      { label: isHindi ? 'अभिभावक का नाम / Guardian Name' : 'Guardian Name', value: data.guardianName || '', key: 'guardianName' },
      { label: isHindi ? 'पंजीकरण संख्या / Registration Number' : 'Registration Number', value: data.registrationNumber || '', key: 'registrationNumber' },
      { label: isHindi ? 'भेंट की तारीख / Visit Date' : 'Visit Date', value: data.visitDate || '', key: 'visitDate' },
      { label: isHindi ? 'स्वास्थ्य स्थिति / Health Condition' : 'Health Condition', value: data.healthCondition || '', key: 'healthCondition' },
      { label: isHindi ? 'उपचार / Treatment' : 'Treatment', value: data.treatment || '', key: 'treatment' },
      { label: isHindi ? 'अगली भेंट / Next Visit' : 'Next Visit', value: data.nextVisit || '', key: 'nextVisit' },
      { label: isHindi ? 'टिप्पणी / Remarks' : 'Remarks', value: data.remarks || '', key: 'remarks' }
    ];
    
    this.addFormFields(fields, yPosition);
    
    // Footer
    this.addFooter(isHindi);
    
    return this.pdf;
  }

  addHeader(title, hindiTitle = null) {
    // Government of India logo placeholder
    this.pdf.setFillColor(200, 200, 200);
    this.pdf.rect(this.margin, 10, 15, 15, 'F');
    this.pdf.setFontSize(8);
    this.pdf.text('LOGO', this.margin + 5, 18);
    
    // Header text
    this.pdf.setFontSize(16);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Government of India', this.margin + 20, 15);
    this.pdf.text('Ministry of Health and Family Welfare', this.margin + 20, 22);
    
    // Form title
    this.pdf.setFontSize(14);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(title, this.margin, 35);
    
    if (hindiTitle) {
      this.pdf.setFontSize(12);
      this.pdf.text(hindiTitle, this.margin, 42);
    }
    
    // Line separator
    this.pdf.setLineWidth(0.5);
    this.pdf.line(this.margin, 48, this.pageWidth - this.margin, 48);
  }

  addFormFields(fields, startY) {
    let yPosition = startY;
    
    fields.forEach((field, index) => {
      if (yPosition > this.pageHeight - 40) {
        this.pdf.addPage();
        yPosition = this.margin;
      }
      
      // Field label
      this.pdf.setFontSize(10);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text(field.label + ':', this.margin, yPosition);
      
      // Field value box
      yPosition += 5;
      this.pdf.setFont('helvetica', 'normal');
      this.pdf.rect(this.margin, yPosition, this.pageWidth - 2 * this.margin, 8);
      
      if (field.value) {
        this.pdf.text(String(field.value), this.margin + 2, yPosition + 5);
      }
      
      yPosition += 15;
    });
    
    return yPosition;
  }

  addFooter(isHindi = false) {
    const footerY = this.pageHeight - 30;
    
    // Signature section
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'bold');
    
    // ASHA worker signature
    this.pdf.text(isHindi ? 'ASHA कार्यकर्ता का हस्ताक्षर:' : 'ASHA Worker Signature:', this.margin, footerY);
    this.pdf.line(this.margin + 50, footerY, this.margin + 100, footerY);
    
    // Date
    this.pdf.text(isHindi ? 'दिनांक / Date:' : 'Date:', this.margin + 110, footerY);
    this.pdf.line(this.margin + 135, footerY, this.margin + 170, footerY);
    
    // Generated by
    const generatedByY = footerY + 10;
    this.pdf.setFontSize(8);
    this.pdf.setFont('helvetica', 'italic');
    this.pdf.text('Generated by ASHA Digital Health System', this.margin, generatedByY);
    this.pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, this.margin, generatedByY + 5);
  }

  downloadPDF(filename) {
    if (this.pdf) {
      this.pdf.save(filename);
    }
  }

  getPDFBlob() {
    if (this.pdf) {
      return this.pdf.output('blob');
    }
    return null;
  }
}

export default PDFGenerator;