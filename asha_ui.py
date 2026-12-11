#!/usr/bin/env python3
"""
ASHA Worker Digital Assistant - Web UI
Beautiful and intuitive interface for ASHA workers to record and manage medical data
"""

import streamlit as st
import os
import json
import pandas as pd
from datetime import datetime, date
import time
import base64
from io import BytesIO

# Configure Streamlit page
st.set_page_config(
    page_title="ASHA Digital Assistant",
    page_icon="🏥",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for beautiful styling
def load_css():
    st.markdown("""
    <style>
    .main-header {
        background: linear-gradient(90deg, #2E86AB 0%, #A23B72 100%);
        padding: 1rem;
        border-radius: 10px;
        margin-bottom: 2rem;
        text-align: center;
        color: white;
    }
    .main-header h1 {
        color: white;
        margin: 0;
        font-size: 2.5rem;
    }
    .main-header p {
        color: white;
        margin: 0.5rem 0 0 0;
        font-size: 1.2rem;
        opacity: 0.9;
    }
    .form-card {
        background: white;
        padding: 1.5rem;
        border-radius: 15px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        border-left: 5px solid #2E86AB;
        margin-bottom: 1rem;
    }
    .success-box {
        background: linear-gradient(90deg, #4CAF50 0%, #45a049 100%);
        color: white;
        padding: 1rem;
        border-radius: 10px;
        margin: 1rem 0;
        text-align: center;
    }
    .warning-box {
        background: linear-gradient(90deg, #ff9800 0%, #f57c00 100%);
        color: white;
        padding: 1rem;
        border-radius: 10px;
        margin: 1rem 0;
        text-align: center;
    }
    .info-box {
        background: linear-gradient(90deg, #2196F3 0%, #1976D2 100%);
        color: white;
        padding: 1rem;
        border-radius: 10px;
        margin: 1rem 0;
        text-align: center;
    }
    .metric-card {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 1rem;
        border-radius: 10px;
        text-align: center;
        margin: 0.5rem;
    }
    .record-card {
        background: #f8f9fa;
        border: 1px solid #dee2e6;
        border-radius: 10px;
        padding: 1rem;
        margin: 0.5rem 0;
        border-left: 4px solid #2E86AB;
    }
    .hindi-text {
        font-family: 'Noto Sans Devanagari', sans-serif;
        font-size: 1.1rem;
    }
    .recording-indicator {
        background: #ff4444;
        color: white;
        padding: 0.5rem 1rem;
        border-radius: 25px;
        animation: pulse 2s infinite;
        text-align: center;
        margin: 1rem 0;
    }
    @keyframes pulse {
        0% { opacity: 1; }
        50% { opacity: 0.5; }
        100% { opacity: 1; }
    }
    .stButton > button {
        background: linear-gradient(90deg, #2E86AB 0%, #A23B72 100%);
        color: white;
        border: none;
        border-radius: 25px;
        padding: 0.5rem 2rem;
        font-weight: bold;
        transition: all 0.3s ease;
    }
    .stButton > button:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    }
    .sidebar .sidebar-content {
        background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
    }
    </style>
    """, unsafe_allow_html=True)

def main_header():
    """Display main header with bilingual text"""
    st.markdown("""
    <div class="main-header">
        <h1>🏥 ASHA Digital Assistant</h1>
        <p class="hindi-text">आशा डिजिटल सहायक | Voice-to-Form Medical Records</p>
    </div>
    """, unsafe_allow_html=True)

def language_selector():
    """Language selection widget"""
    st.sidebar.markdown("### 🌐 Language / भाषा")
    
    language_options = {
        "English": "english",
        "हिंदी (Hindi)": "hindi", 
        "Both / दोनों": "bilingual"
    }
    
    selected = st.sidebar.selectbox(
        "Select Language / भाषा चुनें",
        options=list(language_options.keys()),
        index=0
    )
    
    return language_options[selected]

def form_type_selector(language):
    """Form type selection"""
    st.sidebar.markdown("### 📋 Report Type / रिपोर्ट प्रकार")
    
    form_options = {
        "Patient Visit": {
            "english": "Patient Visit",
            "hindi": "मरीज़ की जांच", 
            "value": "patient_visit"
        },
        "ANC Visit": {
            "english": "ANC (Antenatal Care) Visit",
            "hindi": "ANC विज़िट (गर्भावस्था देखभाल)",
            "value": "anc_visit"
        },
        "Child Immunization": {
            "english": "Child Immunization",
            "hindi": "बच्चों का टीकाकरण",
            "value": "immunization"
        },
        "TB Follow-up": {
            "english": "TB Follow-up",
            "hindi": "टीबी फॉलो-अप",
            "value": "tb_followup"
        },
        "Village Survey": {
            "english": "Village Health Survey", 
            "hindi": "गांव स्वास्थ्य सर्वेक्षण",
            "value": "village_survey"
        },
        "Medicine Distribution": {
            "english": "Medicine Distribution",
            "hindi": "दवा वितरण",
            "value": "medicine_distribution"
        }
    }
    
    # Create display options based on language
    if language == "hindi":
        options = [f"{form_options[key]['hindi']}" for key in form_options.keys()]
    elif language == "bilingual":
        options = [f"{form_options[key]['english']} / {form_options[key]['hindi']}" for key in form_options.keys()]
    else:
        options = [f"{form_options[key]['english']}" for key in form_options.keys()]
    
    selected_idx = st.sidebar.selectbox(
        "Select Form Type / फॉर्म प्रकार चुनें",
        options=range(len(options)),
        format_func=lambda x: options[x]
    )
    
    form_keys = list(form_options.keys())
    return form_options[form_keys[selected_idx]]["value"]

def record_audio_ui(language):
    """Audio recording interface"""
    st.markdown("### 🎤 Audio Recording / ऑडियो रिकॉर्डिंग")
    
    col1, col2 = st.columns([2, 1])
    
    with col1:
        if language == "hindi":
            st.markdown("**मरीज़ की जानकारी स्पष्ट रूप से बोलें:**")
        elif language == "bilingual":
            st.markdown("**Speak clearly / स्पष्ट रूप से बोलें:**")
        else:
            st.markdown("**Speak patient details clearly:**")
    
    # Audio recording component (simplified for demo)
    audio_file = st.file_uploader(
        "Upload Audio File / ऑडियो फ़ाइल अपलोड करें", 
        type=['wav', 'mp3', 'm4a'],
        help="Record audio using your device's voice recorder and upload here"
    )
    
    if audio_file:
        st.audio(audio_file, format='audio/wav')
        
        if language == "hindi":
            st.markdown('<div class="success-box">✅ ऑडियो फ़ाइल अपलोड हो गई</div>', unsafe_allow_html=True)
        else:
            st.markdown('<div class="success-box">✅ Audio file uploaded successfully</div>', unsafe_allow_html=True)
        
        return audio_file
    
    return None

def display_sample_inputs(form_type, language):
    """Display sample voice inputs for each form type"""
    
    samples = {
        "patient_visit": {
            "english": "Patient Rajesh Kumar, 42 year old male, fever 101 degrees for 3 days, headache, body pain, blood pressure 130 over 85, gave paracetamol tablets, refer to PHC if worse.",
            "hindi": "मरीज़ राजेश कुमार, 42 साल का पुरुष, 3 दिन से 101 डिग्री बुखार, सिरदर्द, शरीर में दर्द, ब्लड प्रेशर 130/85, पैरासिटामोल दी, बिगड़े तो PHC भेजें।"
        },
        "anc_visit": {
            "english": "ANC visit Priya Sharma, 26 years old, 28 weeks pregnant, weight 58 kg, blood pressure 120 over 80, hemoglobin 9.5, gave iron tablets, next visit 4 weeks.",
            "hindi": "ANC विज़िट प्रिया शर्मा, 26 साल, 28 सप्ताह गर्भवती, वजन 58 किलो, ब्लड प्रेशर 120/80, हीमोग्लोबिन 9.5, आयरन टैबलेट दी, अगली विज़िट 4 सप्ताह।"
        },
        "immunization": {
            "english": "Baby Ananya, 6 months old, gave DPT third dose, OPV third dose, hepatitis B vaccine, weight 7.2 kg, mild fever last time, next measles vaccine at 9 months.",
            "hindi": "बच्ची अनन्या, 6 महीने की, DPT तीसरा डोज़, OPV तीसरा डोज़, हेपेटाइटिस B वैक्सीन दी, वजन 7.2 किलो, पिछली बार हल्का बुखार, 9 महीने में खसरा।"
        },
        "tb_followup": {
            "english": "TB followup Suresh Patel, 35 years old, month 4 treatment, taking medicines regularly, cough improved, appetite better, weight 55 kg, no side effects.",
            "hindi": "TB फॉलो-अप सुरेश पटेल, 35 साल, चौथा महीना इलाज, दवा नियमित ले रहे, खांसी में सुधार, भूख बेहतर, वजन 55 किलो, कोई साइड इफेक्ट नहीं।"
        },
        "village_survey": {
            "english": "Surveyed 30 households, 150 people, 4 pregnant women, 12 children missed vaccination, fever in 8 people, diarrhea 6 children, dirty water 20 houses, urgent attention needed.",
            "hindi": "30 घरों का सर्वे, 150 लोग, 4 गर्भवती महिलाएं, 12 बच्चों के टीके छूटे, 8 में बुखार, 6 बच्चों में दस्त, 20 घरों में गंदा पानी, तुरंत ध्यान चाहिए।"
        },
        "medicine_distribution": {
            "english": "Distributed to 25 people, paracetamol 15 patients, ORS 8 patients, iron tablets 6 pregnant women, zinc 4 children, need more zinc tablets, stock remaining 50 paracetamol.",
            "hindi": "25 लोगों को वितरण, पैरासिटामोल 15 मरीज़, ORS 8 मरीज़, आयरन टैबलेट 6 गर्भवती, जिंक 4 बच्चे, और जिंक चाहिए, 50 पैरासिटामोल बचे।"
        }
    }
    
    with st.expander("📝 Sample Voice Input / नमूना आवाज़ इनपुट"):
        if language == "hindi":
            st.markdown("**हिंदी में बोलें:**")
            st.markdown(f'<div class="info-box hindi-text">{samples[form_type]["hindi"]}</div>', unsafe_allow_html=True)
        elif language == "bilingual":
            st.markdown("**English Sample:**")
            st.markdown(f'<div class="info-box">{samples[form_type]["english"]}</div>', unsafe_allow_html=True)
            st.markdown("**हिंदी नमूना:**")
            st.markdown(f'<div class="info-box hindi-text">{samples[form_type]["hindi"]}</div>', unsafe_allow_html=True)
        else:
            st.markdown("**English Sample:**")
            st.markdown(f'<div class="info-box">{samples[form_type]["english"]}</div>', unsafe_allow_html=True)

def process_audio_backend(audio_file, form_type, language):
    """Process audio using the backend system"""
    
    # Save uploaded file temporarily
    temp_path = f"temp_audio_{int(time.time())}.wav"
    with open(temp_path, "wb") as f:
        f.write(audio_file.getvalue())
    
    try:
        # Import backend functions
        from process_audio_llama import (
            check_dependencies, transcribe_audio, extract_asha_info,
            load_supabase_config, ASHADatabase
        )
        
        # Check dependencies
        import config
        whisper_exe = config.WHISPER_EXE
        whisper_model = config.WHISPER_MODEL
        llama_cli = config.LLAMA_CLI
        llama_model = config.LLAMA_MODEL
        
        # Transcribe audio
        transcript = transcribe_audio(whisper_exe, whisper_model, temp_path)
        
        # Extract information
        info = extract_asha_info(llama_cli, llama_model, transcript, language, form_type)
        
        # Save to database
        try:
            from supabase_integration import load_supabase_config, ASHADatabase
            url, key = load_supabase_config()
            if url and key:
                db = ASHADatabase(url, key)
                record_id = db.save_asha_record(
                    form_data=info,
                    audio_path=temp_path,
                    transcript=transcript
                )
                info['database_id'] = record_id
        except Exception as e:
            st.warning(f"Database save failed: {e}")
        
        return transcript, info
        
    except Exception as e:
        st.error(f"Processing failed: {e}")
        return None, None
    
    finally:
        # Clean up temp file
        if os.path.exists(temp_path):
            os.remove(temp_path)

def display_medical_record(record_data, language):
    """Display the processed medical record beautifully"""
    
    st.markdown("### 📋 Medical Record / मेडिकल रिकॉर्ड")
    
    # Record header
    form_type = record_data.get('form_type', 'Unknown')
    st.markdown(f'<div class="form-card"><h4>📄 {form_type}</h4></div>', unsafe_allow_html=True)
    
    # Patient details
    if 'patient_details' in record_data or 'child_details' in record_data:
        st.markdown("#### 👤 Patient Information / मरीज़ की जानकारी")
        
        patient_info = record_data.get('patient_details', record_data.get('child_details', {}))
        
        col1, col2, col3 = st.columns(3)
        with col1:
            st.metric("Name / नाम", patient_info.get('name', 'Not specified'))
        with col2:
            age = patient_info.get('age', patient_info.get('age_years', 'Not specified'))
            st.metric("Age / उम्र", age)
        with col3:
            gender = patient_info.get('gender', 'Not specified')
            st.metric("Gender / लिंग", gender)
    
    # Form-specific details
    if form_type == "Patient Visit Record":
        display_patient_visit_details(record_data, language)
    elif form_type == "ANC Visit Record":
        display_anc_visit_details(record_data, language)
    elif form_type == "Child Immunization Record":
        display_immunization_details(record_data, language)
    elif form_type == "TB Follow-up Record":
        display_tb_followup_details(record_data, language)
    elif form_type == "Village Health Survey":
        display_village_survey_details(record_data, language)
    elif form_type == "Medicine Distribution Record":
        display_medicine_distribution_details(record_data, language)
    
    # Confidence score
    confidence = record_data.get('visit_details', {}).get('confidence_score', 0)
    if confidence:
        st.markdown("#### 🎯 AI Confidence / AI विश्वसनीयता")
        st.progress(confidence)
        st.write(f"Confidence Score: {confidence:.1%}")
    
    # Database ID
    if 'database_id' in record_data:
        st.markdown(f"**Database ID:** `{record_data['database_id']}`")

def display_patient_visit_details(data, language):
    """Display patient visit specific details"""
    visit_details = data.get('visit_details', {})
    treatment = data.get('treatment', {})
    
    col1, col2 = st.columns(2)
    
    with col1:
        st.markdown("##### 🩺 Symptoms / लक्षण")
        symptoms = visit_details.get('symptoms', [])
        if symptoms:
            for symptom in symptoms:
                st.write(f"• {symptom}")
        else:
            st.write("No symptoms recorded")
        
        st.markdown("##### 💊 Medicines Given / दी गई दवाएं")
        medicines = treatment.get('medicines_given', [])
        if medicines:
            for medicine in medicines:
                st.write(f"• {medicine}")
        else:
            st.write("No medicines given")
    
    with col2:
        st.markdown("##### 📊 Vital Signs / महत्वपूर्ण संकेत")
        st.write(visit_details.get('vital_signs', 'Not recorded'))
        
        st.markdown("##### 🔍 Diagnosis / निदान")
        st.write(visit_details.get('diagnosis', 'Not specified'))
        
        st.markdown("##### 🏥 Referral / रेफरल")
        referral = treatment.get('referral_needed', 'No')
        if 'Yes' in str(referral):
            st.error(f"⚠️ {referral}")
        else:
            st.success("✅ No referral needed")

def display_anc_visit_details(data, language):
    """Display ANC visit specific details"""
    pregnancy = data.get('pregnancy_details', {})
    treatment = data.get('treatment', {})
    
    col1, col2 = st.columns(2)
    
    with col1:
        st.markdown("##### 🤱 Pregnancy Details / गर्भावस्था विवरण")
        st.write(f"**Week / सप्ताह:** {pregnancy.get('pregnancy_week', 'Not mentioned')}")
        st.write(f"**Weight / वजन:** {pregnancy.get('weight', 'Not recorded')}")
        st.write(f"**BP:** {pregnancy.get('blood_pressure', 'Not recorded')}")
        st.write(f"**Hemoglobin:** {pregnancy.get('hemoglobin', 'Not recorded')}")
    
    with col2:
        st.markdown("##### ⚠️ Complications / जटिलताएं")
        complications = pregnancy.get('complications', [])
        if complications:
            for comp in complications:
                st.warning(f"• {comp}")
        else:
            st.success("No complications")
        
        st.markdown("##### 💊 Supplements / सप्लीमेंट")
        supplements = treatment.get('supplements_given', [])
        for supp in supplements:
            st.write(f"• {supp}")

def display_immunization_details(data, language):
    """Display immunization specific details"""
    vaccination = data.get('vaccination_details', {})
    
    col1, col2 = st.columns(2)
    
    with col1:
        st.markdown("##### 💉 Vaccines Given / दिए गए टीके")
        vaccines_given = vaccination.get('vaccines_given_today', [])
        for vaccine in vaccines_given:
            st.success(f"✅ {vaccine}")
        
        st.markdown("##### ⏰ Next Vaccination / अगला टीकाकरण")
        st.info(vaccination.get('next_vaccination_date', 'To be scheduled'))
    
    with col2:
        st.markdown("##### ⚠️ Side Effects / साइड इफेक्ट")
        side_effects = vaccination.get('side_effects_reported', [])
        if side_effects:
            for effect in side_effects:
                st.warning(f"• {effect}")
        else:
            st.success("No side effects reported")
        
        st.markdown("##### 📅 Vaccines Due / बकाया टीके")
        vaccines_due = vaccination.get('vaccines_due', [])
        for vaccine in vaccines_due:
            st.warning(f"⏳ {vaccine}")

def display_tb_followup_details(data, language):
    """Display TB follow-up specific details"""
    treatment = data.get('treatment_details', {})
    followup = data.get('follow_up', {})
    
    col1, col2 = st.columns(2)
    
    with col1:
        st.markdown("##### 📅 Treatment Progress / इलाज की प्रगति")
        st.metric("Treatment Month / इलाज का महीना", treatment.get('treatment_month', 'Unknown'))
        st.write(f"**DOTS Compliance:** {treatment.get('dots_compliance', 'Unknown')}")
        st.write(f"**Symptoms Improvement:** {treatment.get('symptoms_improvement', 'Unknown')}")
    
    with col2:
        st.markdown("##### ⚖️ Health Status / स्वास्थ्य स्थिति")
        st.write(f"**Current Weight:** {treatment.get('current_weight', 'Not recorded')}")
        
        side_effects = treatment.get('side_effects', [])
        if side_effects:
            st.markdown("**Side Effects:**")
            for effect in side_effects:
                st.warning(f"• {effect}")
        else:
            st.success("No side effects")

def display_village_survey_details(data, language):
    """Display village survey specific details"""
    survey = data.get('survey_details', {})
    health = data.get('health_findings', {})
    env = data.get('environmental_health', {})
    
    col1, col2 = st.columns(2)
    
    with col1:
        st.markdown("##### 🏘️ Survey Statistics / सर्वे आंकड़े")
        st.metric("Households / घर", survey.get('households_visited', 0))
        st.metric("Population / जनसंख्या", survey.get('population_surveyed', 0))
        st.metric("Pregnant Women / गर्भवती महिलाएं", health.get('pregnant_women_identified', 0))
        st.metric("Children Need Vaccination / बच्चों को टीके चाहिए", health.get('children_needing_vaccination', 0))
    
    with col2:
        st.markdown("##### 🏥 Health Issues / स्वास्थ्य समस्याएं")
        health_issues = health.get('common_health_issues', [])
        for issue in health_issues:
            st.warning(f"• {issue}")
        
        st.markdown("##### 🚰 Environmental Issues / पर्यावरणीय समस्याएं")
        sanitation = env.get('sanitation_issues', [])
        for issue in sanitation:
            st.error(f"• {issue}")

def display_medicine_distribution_details(data, language):
    """Display medicine distribution specific details"""
    distribution = data.get('distribution_details', {})
    stock = data.get('stock_status', {})
    
    col1, col2 = st.columns(2)
    
    with col1:
        st.markdown("##### 💊 Medicines Distributed / वितरित दवाएं")
        medicines = distribution.get('medicines_distributed', [])
        for medicine in medicines:
            st.success(f"✅ {medicine}")
        
        st.metric("Total Beneficiaries / कुल लाभार्थी", distribution.get('total_beneficiaries', 0))
    
    with col2:
        st.markdown("##### 📦 Stock Status / स्टॉक स्थिति")
        remaining = stock.get('remaining_stock', {})
        for medicine, quantity in remaining.items():
            st.info(f"{medicine}: {quantity}")
        
        additional_needed = stock.get('additional_stock_needed', '')
        if 'needed' in additional_needed.lower():
            st.warning(f"⚠️ {additional_needed}")
        else:
            st.success("✅ Stock sufficient")

def view_records():
    """View saved records interface"""
    st.markdown("### 📊 View Records / रिकॉर्ड देखें")
    
    try:
        from supabase_integration import load_supabase_config, ASHADatabase
        
        url, key = load_supabase_config()
        if not url or not key:
            st.warning("Database not configured. Please run setup_supabase.py first.")
            return
        
        db = ASHADatabase(url, key)
        
        # Filters
        col1, col2, col3 = st.columns(3)
        
        with col1:
            form_type_filter = st.selectbox(
                "Filter by Form Type",
                ["All", "Patient Visit Record", "ANC Visit Record", "Child Immunization Record", 
                 "TB Follow-up Record", "Village Health Survey", "Medicine Distribution Record"]
            )
        
        with col2:
            date_from = st.date_input("From Date", value=date.today())
        
        with col3:
            date_to = st.date_input("To Date", value=date.today())
        
        # Get records
        if form_type_filter == "All":
            records = db.get_records_by_date(str(date_from), str(date_to))
        else:
            records = db.get_records_by_form_type(form_type_filter)
            records = [r for r in records if date_from <= datetime.fromisoformat(r['created_at'].replace('Z', '+00:00')).date() <= date_to]
        
        # Display records
        if records:
            st.markdown(f"**Found {len(records)} records**")
            
            for record in records[:10]:  # Show latest 10
                with st.expander(f"📋 {record['form_type']} - {record['patient_name']} ({record['created_at'][:10]})"):
                    col1, col2 = st.columns(2)
                    
                    with col1:
                        st.json(record['record_data'])
                    
                    with col2:
                        st.write(f"**Patient:** {record['patient_name']}")
                        st.write(f"**Age:** {record['patient_age']}")
                        st.write(f"**Gender:** {record['patient_gender']}")
                        st.write(f"**Confidence:** {record['confidence_score']}")
                        st.write(f"**Language:** {record['language']}")
                        
                        if record['transcript']:
                            st.text_area("Transcript", record['transcript'], height=100)
        else:
            st.info("No records found for the selected criteria.")
        
        # Statistics
        stats = db.get_statistics()
        if stats:
            st.markdown("### 📈 Statistics / आंकड़े")
            
            col1, col2, col3 = st.columns(3)
            with col1:
                st.markdown(f'<div class="metric-card"><h3>{stats["total_records"]}</h3><p>Total Records</p></div>', unsafe_allow_html=True)
            
            with col2:
                form_types = len(stats["records_by_form_type"])
                st.markdown(f'<div class="metric-card"><h3>{form_types}</h3><p>Form Types</p></div>', unsafe_allow_html=True)
            
            with col3:
                latest_date = stats["last_updated"][:10]
                st.markdown(f'<div class="metric-card"><h3>{latest_date}</h3><p>Last Updated</p></div>', unsafe_allow_html=True)
            
            # Chart of form types
            if stats["records_by_form_type"]:
                df = pd.DataFrame(list(stats["records_by_form_type"].items()), columns=["Form Type", "Count"])
                st.bar_chart(df.set_index("Form Type"))
    
    except Exception as e:
        st.error(f"Error loading records: {e}")

def main():
    """Main application"""
    load_css()
    main_header()
    
    # Sidebar navigation
    st.sidebar.markdown("## 🧭 Navigation / नेविगेशन")
    page = st.sidebar.selectbox(
        "Select Page / पृष्ठ चुनें",
        ["🎤 Record Audio / ऑडियो रिकॉर्ड करें", 
         "📊 View Records / रिकॉर्ड देखें",
         "ℹ️ Help / सहायता"]
    )
    
    if page == "🎤 Record Audio / ऑडियो रिकॉर्ड करें":
        # Language and form selection
        language = language_selector()
        form_type = form_type_selector(language)
        
        # Display sample inputs
        display_sample_inputs(form_type, language)
        
        # Audio recording
        audio_file = record_audio_ui(language)
        
        if audio_file:
            col1, col2 = st.columns([1, 1])
            
            with col1:
                if st.button("🔄 Process Audio / ऑडियो प्रोसेस करें"):
                    with st.spinner("Processing audio... / ऑडियो प्रोसेस हो रहा है..."):
                        transcript, record_data = process_audio_backend(audio_file, form_type, language)
                    
                    if transcript and record_data:
                        st.markdown('<div class="success-box">✅ Audio processed successfully! / ऑडियो सफलतापूर्वक प्रोसेस हुआ!</div>', unsafe_allow_html=True)
                        
                        # Display transcript
                        st.markdown("#### 📝 Transcript / ट्रांसक्रिप्ट")
                        st.text_area("", transcript, height=100)
                        
                        # Display medical record
                        display_medical_record(record_data, language)
                        
                        # Download JSON
                        json_str = json.dumps(record_data, indent=2, ensure_ascii=False)
                        st.download_button(
                            label="📥 Download Record / रिकॉर्ड डाउनलोड करें",
                            data=json_str,
                            file_name=f"asha_record_{int(time.time())}.json",
                            mime="application/json"
                        )
    
    elif page == "📊 View Records / रिकॉर्ड देखें":
        view_records()
    
    elif page == "ℹ️ Help / सहायता":
        st.markdown("### 📚 How to Use / उपयोग कैसे करें")
        
        with st.expander("🎤 Recording Audio / ऑडियो रिकॉर्डिंग"):
            st.markdown("""
            **English:**
            1. Select your preferred language
            2. Choose the type of medical form
            3. Record audio using your device's voice recorder
            4. Upload the audio file
            5. Click "Process Audio" to generate medical record
            
            **हिंदी:**
            1. अपनी पसंदीदा भाषा चुनें
            2. मेडिकल फॉर्म का प्रकार चुनें  
            3. अपने डिवाइस के वॉयस रिकॉर्डर से ऑडियो रिकॉर्ड करें
            4. ऑडियो फ़ाइल अपलोड करें
            5. मेडिकल रिकॉर्ड बनाने के लिए "Process Audio" पर क्लिक करें
            """)
        
        with st.expander("📊 Viewing Records / रिकॉर्ड देखना"):
            st.markdown("""
            **English:**
            - Use filters to find specific records
            - View detailed medical information
            - Export records as needed
            - Monitor statistics and trends
            
            **हिंदी:**
            - विशिष्ट रिकॉर्ड खोजने के लिए फ़िल्टर का उपयोग करें
            - विस्तृत मेडिकल जानकारी देखें
            - आवश्यकतानुसार रिकॉर्ड निर्यात करें
            - आंकड़े और रुझान की निगरानी करें
            """)
        
        st.markdown("### 🆘 Support / सहायता")
        st.info("For technical support, contact your system administrator / तकनीकी सहायता के लिए, अपने सिस्टम एडमिनिस्ट्रेटर से संपर्क करें")

if __name__ == "__main__":
    main()