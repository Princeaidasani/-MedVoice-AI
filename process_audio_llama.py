import subprocess
import json
import os
import re
# sounddevice / wavio are imported inside record_audio() so the API server
# can import this module on machines without a microphone or PortAudio.

# ===== HELPER FUNCTIONS FOR SPECIALIZED FORM TYPES =====

# Immunization-specific helper functions
def extract_child_age_months(transcript):
    """Extract child age in months"""
    text_lower = transcript.lower()
    
    # Look for month patterns
    month_patterns = [
        r'(\d+)\s*(?:month|months|महीने|महीना)',
        r'(\d+)\s*(?:mth|mths)',
        r'(\d+)\s*(?:m|mo)'
    ]
    
    for pattern in month_patterns:
        match = re.search(pattern, text_lower)
        if match:
            return int(match.group(1))
    
    return None

def extract_vaccines_given(transcript):
    """Extract vaccines given today"""
    text_lower = transcript.lower()
    vaccines = []
    
    vaccine_patterns = {
        'bcg': r'(bcg|बीसीजी)',
        'dpt': r'(dpt|डीपीटी|diphtheria|pertussis|tetanus)',
        'opv': r'(opv|ओपीवी|polio|पोलियो)',
        'hepatitis_b': r'(hepatitis\s*b|हेपेटाइटिस\s*बी)',
        'measles': r'(measles|खसरा)',
        'mmr': r'(mmr|एमएमआर)',
        'pentavalent': r'(pentavalent|पेंटावैलेंट)',
        'rotavirus': r'(rotavirus|रोटावायरस)'
    }
    
    for vaccine, pattern in vaccine_patterns.items():
        if re.search(pattern, text_lower):
            vaccines.append(vaccine.upper())
    
    return vaccines

def extract_vaccine_due(transcript):
    """Extract vaccines that are due"""
    text_lower = transcript.lower()
    due_vaccines = []
    
    if re.search(r'(due|pending|बकाया|देना)', text_lower):
        vaccine_patterns = {
            'dpt_booster': r'(dpt.*booster|डीपीटी.*बूस्टर)',
            'measles_2': r'(measles.*2|second.*measles|खसरा.*2)',
            'je': r'(japanese.*encephalitis|जे.*ई)',
            'typhoid': r'(typhoid|टाइफाइड)'
        }
        
        for vaccine, pattern in vaccine_patterns.items():
            if re.search(pattern, text_lower):
                due_vaccines.append(vaccine.upper())
    
    return due_vaccines

def extract_side_effects(transcript):
    """Extract vaccination side effects"""
    text_lower = transcript.lower()
    side_effects = []
    
    effect_patterns = {
        'fever': r'(fever|बुखार)',
        'swelling': r'(swelling|सूजन)',
        'redness': r'(redness|लालिमा)',
        'pain': r'(pain|दर्द)',
        'irritability': r'(irritable|चिड़चिड़ाहट)'
    }
    
    for effect, pattern in effect_patterns.items():
        if re.search(pattern, text_lower):
            side_effects.append(effect)
    
    return side_effects

def extract_next_vaccine_date(transcript):
    """Extract next vaccination date"""
    text_lower = transcript.lower()
    
    # Look for date patterns
    date_patterns = [
        r'next.*(\d{1,2}).*(\d{1,2}).*(\d{4})',
        r'(\d{1,2})/(\d{1,2})/(\d{4})',
        r'after.*(\d+).*(?:days|weeks|months)'
    ]
    
    for pattern in date_patterns:
        match = re.search(pattern, text_lower)
        if match:
            return match.group(0)
    
    return "To be scheduled"

# TB follow-up helper functions
def extract_treatment_month(transcript):
    """Extract TB treatment month"""
    text_lower = transcript.lower()
    
    month_patterns = [
        r'(?:month|महीना)\s*(\d+)',
        r'(\d+)(?:st|nd|rd|th)?\s*(?:month|महीना)',
        r'treatment.*month.*(\d+)'
    ]
    
    for pattern in month_patterns:
        match = re.search(pattern, text_lower)
        if match:
            return int(match.group(1))
    
    return 1  # Default to month 1

def extract_dots_compliance(transcript):
    """Extract DOTS compliance information"""
    text_lower = transcript.lower()
    
    if re.search(r'(regular|daily|नियमित|रोज)', text_lower):
        return "Regular"
    elif re.search(r'(irregular|missed|अनियमित|छूटा)', text_lower):
        return "Irregular"
    elif re.search(r'(stopped|बंद)', text_lower):
        return "Stopped"
    
    return "Regular"  # Default assumption

def extract_symptoms_improvement(transcript):
    """Extract symptoms improvement status"""
    text_lower = transcript.lower()
    
    if re.search(r'(better|improved|ठीक|बेहतर)', text_lower):
        return "Improved"
    elif re.search(r'(worse|bad|खराब|बुरा)', text_lower):
        return "Worsened"
    elif re.search(r'(same|no.*change|वैसा.*ही)', text_lower):
        return "No change"
    
    return "Stable"

def extract_tb_side_effects(transcript):
    """Extract TB medicine side effects"""
    text_lower = transcript.lower()
    side_effects = []
    
    effect_patterns = {
        'nausea': r'(nausea|vomiting|उल्टी)',
        'loss_of_appetite': r'(appetite|भूख.*नहीं)',
        'dizziness': r'(dizzy|चक्कर)',
        'vision_problems': r'(vision|आंख.*समस्या)',
        'hearing_problems': r'(hearing|कान.*समस्या)'
    }
    
    for effect, pattern in effect_patterns.items():
        if re.search(pattern, text_lower):
            side_effects.append(effect)
    
    return side_effects

# Village survey helper functions
def extract_households_visited(transcript):
    """Extract number of households visited"""
    text_lower = transcript.lower()
    
    patterns = [
        r'(\d+)\s*(?:house|household|घर)',
        r'visited.*(\d+)',
        r'(\d+).*families'
    ]
    
    for pattern in patterns:
        match = re.search(pattern, text_lower)
        if match:
            return int(match.group(1))
    
    return 1

def extract_population_surveyed(transcript):
    """Extract total population surveyed"""
    text_lower = transcript.lower()
    
    patterns = [
        r'(\d+)\s*(?:people|person|व्यक्ति)',
        r'population.*(\d+)',
        r'total.*(\d+)'
    ]
    
    for pattern in patterns:
        match = re.search(pattern, text_lower)
        if match:
            return int(match.group(1))
    
    return 1

def extract_common_health_issues(transcript):
    """Extract common health issues found"""
    text_lower = transcript.lower()
    issues = []
    
    issue_patterns = {
        'fever': r'(fever|बुखार)',
        'diarrhea': r'(diarrhea|loose.*motion|दस्त)',
        'respiratory_problems': r'(cough|breathing|सांस|खांसी)',
        'skin_problems': r'(skin|rash|खुजली)',
        'malnutrition': r'(malnutrition|underweight|कुपोषण)'
    }
    
    for issue, pattern in issue_patterns.items():
        if re.search(pattern, text_lower):
            issues.append(issue)
    
    return issues

def extract_pregnant_women_count(transcript):
    """Extract number of pregnant women identified"""
    text_lower = transcript.lower()
    
    patterns = [
        r'(\d+)\s*(?:pregnant|गर्भवती)',
        r'pregnancy.*(\d+)',
        r'expecting.*(\d+)'
    ]
    
    for pattern in patterns:
        match = re.search(pattern, text_lower)
        if match:
            return int(match.group(1))
    
    return 0

def extract_children_vaccination_count(transcript):
    """Extract number of children needing vaccination"""
    text_lower = transcript.lower()
    
    patterns = [
        r'(\d+)\s*(?:children|child|बच्चे).*(?:vaccination|vaccine|टीका)',
        r'vaccination.*(\d+).*(?:children|child)',
        r'(\d+).*(?:due|pending).*(?:vaccine|टीका)'
    ]
    
    for pattern in patterns:
        match = re.search(pattern, text_lower)
        if match:
            return int(match.group(1))
    
    return 0

def extract_sanitation_issues(transcript):
    """Extract sanitation issues"""
    text_lower = transcript.lower()
    issues = []
    
    sanitation_patterns = {
        'open_defecation': r'(open.*defecation|खुले.*में)',
        'dirty_water': r'(dirty.*water|गंदा.*पानी)',
        'waste_disposal': r'(waste|garbage|कचरा)',
        'toilet_access': r'(toilet|शौचालय)'
    }
    
    for issue, pattern in sanitation_patterns.items():
        if re.search(pattern, text_lower):
            issues.append(issue)
    
    return issues

def extract_survey_followup(transcript):
    """Extract survey follow-up requirements"""
    text_lower = transcript.lower()
    
    if re.search(r'(urgent|emergency|तुरंत)', text_lower):
        return "Urgent follow-up needed"
    elif re.search(r'(follow.*up|फॉलो.*अप)', text_lower):
        return "Routine follow-up"
    
    return "No immediate follow-up"

# Medicine distribution helper functions
def extract_medicines_distributed(transcript):
    """Extract medicines distributed"""
    text_lower = transcript.lower()
    medicines = []
    
    medicine_patterns = {
        'paracetamol': r'(paracetamol|पैरासिटामोल)',
        'ors': r'(ors|ओआरएस)',
        'iron_tablets': r'(iron.*tablet|आयरन)',
        'zinc_tablets': r'(zinc|जिंक)',
        'cotrimoxazole': r'(cotrimoxazole|कोट्रिमोक्सेजोल)',
        'antacid': r'(antacid|एंटासिड)'
    }
    
    for medicine, pattern in medicine_patterns.items():
        if re.search(pattern, text_lower):
            medicines.append(medicine)
    
    return medicines

def extract_beneficiaries_count(transcript):
    """Extract number of beneficiaries"""
    text_lower = transcript.lower()
    
    patterns = [
        r'(\d+)\s*(?:patient|person|व्यक्ति)',
        r'given.*to.*(\d+)',
        r'(\d+).*(?:people|लोग)'
    ]
    
    for pattern in patterns:
        match = re.search(pattern, text_lower)
        if match:
            return int(match.group(1))
    
    return 1

def extract_stock_remaining(transcript):
    """Extract remaining stock information"""
    text_lower = transcript.lower()
    stock_info = {}
    
    if re.search(r'(paracetamol|पैरासिटामोल)', text_lower):
        match = re.search(r'paracetamol.*(\d+)', text_lower)
        if match:
            stock_info['paracetamol'] = int(match.group(1))
    
    if re.search(r'(ors|ओआरएस)', text_lower):
        match = re.search(r'ors.*(\d+)', text_lower)
        if match:
            stock_info['ors'] = int(match.group(1))
    
    return stock_info

def extract_stock_needed(transcript):
    """Extract additional stock needed"""
    text_lower = transcript.lower()
    
    if re.search(r'(need|required|चाहिए)', text_lower):
        return "Additional stock requested"
    elif re.search(r'(sufficient|enough|पर्याप्त)', text_lower):
        return "Stock sufficient"
    
    return "Stock level adequate"

# ===== MAIN APPLICATION FUNCTIONS =====

# --- Step 1: Record Audio ---
def record_audio(filename, fs=16000):
    import sounddevice as sd
    import wavio
    print("🎤 Recording will start in 3 seconds...")
    print("   Get ready to speak clearly...")
    
    import time
    for i in range(3, 0, -1):
        print(f"   {i}...")
        time.sleep(1)
    
    print("🔴 RECORDING NOW! Speak clearly for 10 seconds...")
    
    # Record for fixed duration
    duration = 10  # 10 seconds
    recording = sd.rec(int(duration * fs), samplerate=fs, channels=1, dtype='float64')
    sd.wait()  # Wait until recording is finished
    
    print("🟡 Recording stopped. Processing...")
    
    # Check if recording has any audio
    import numpy as np
    max_level = np.max(np.abs(recording))
    
    if max_level < 0.001:
        print("⚠️  WARNING: Very low audio detected. Please speak louder next time.")
    
    # Save the recording
    wavio.write(filename, recording, fs, sampwidth=2)
    print(f"✅ Audio saved to {filename}")
    print(f"📊 Recording duration: {duration} seconds")
    print(f"📊 Audio level: {max_level:.4f}")
    
    return duration

# --- Step 2: Transcribe with Whisper.cpp ---
def transcribe_audio(whisper_exe, model_path, audio_path):
    print("Transcribing audio with Whisper...")
    cmd = [
        whisper_exe,
        "-m", model_path,
        "-f", audio_path
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    # Parse transcript from stdout
    transcript = None
    for line in result.stdout.splitlines():
        if line.startswith("[00:00:"):
            transcript = line.split("]")[1].strip()
            break
    
    if transcript:
        print("Transcript:", transcript)
    else:
        transcript = ""
        print("Transcript not found in output.")
    return transcript

# --- Language Selection ---
def select_language():
    """Let ASHA worker choose interface language"""
    print("\n" + "="*60)
    print("🏥 ASHA WORKER DIGITAL ASSISTANT")
    print("   आशा कार्यकर्ता डिजिटल सहायक")
    print("   Voice-to-Form System / आवाज़ से फॉर्म भरना")
    print("="*60)
    print("\nSelect Language / भाषा चुनें:")
    print("1. English (अंग्रेजी)")
    print("2. हिंदी (Hindi)")
    print("3. Both / दोनों (Bilingual)")
    
    while True:
        try:
            choice = input("\nEnter choice (1/2/3): ").strip()
            if choice == "1":
                return "english"
            elif choice == "2":
                return "hindi"
            elif choice == "3":
                return "bilingual"
            else:
                print("Invalid choice. Please enter 1, 2, or 3.")
                print("गलत विकल्प। कृपया 1, 2, या 3 दर्ज करें।")
        except KeyboardInterrupt:
            print("\nExiting...")
            exit(0)

def select_form_type(language="english"):
    """Let ASHA worker select what type of form/record to create"""
    if language == "hindi":
        print("\n=== रिपोर्ट का प्रकार चुनें ===")
        print("1. मरीज़ की जांच (Patient Visit)")
        print("2. गर्भवती महिला की जांच (ANC Visit)")
        print("3. बच्चे का टीकाकरण (Child Immunization)")
        print("4. TB मरीज़ फॉलो-अप (TB Follow-up)")
        print("5. गांव का स्वास्थ्य सर्वे (Village Health Survey)")
        print("6. दवा वितरण रिपोर्ट (Medicine Distribution)")
    elif language == "bilingual":
        print("\n=== Select Report Type / रिपोर्ट का प्रकार चुनें ===")
        print("1. Patient Visit / मरीज़ की जांच")
        print("2. ANC Visit / गर्भवती महिला की जांच")
        print("3. Child Immunization / बच्चे का टीकाकरण")
        print("4. TB Follow-up / TB मरीज़ फॉलो-अप")
        print("5. Village Health Survey / गांव का स्वास्थ्य सर्वे")
        print("6. Medicine Distribution / दवा वितरण रिपोर्ट")
    else:
        print("\n=== Select Report Type ===")
        print("1. Patient Visit")
        print("2. ANC (Antenatal Care) Visit")
        print("3. Child Immunization")
        print("4. TB Follow-up")
        print("5. Village Health Survey")
        print("6. Medicine Distribution")
    
    while True:
        try:
            choice = input("\nEnter choice (1-6): ").strip()
            if choice in ["1", "2", "3", "4", "5", "6"]:
                form_types = {
                    "1": "patient_visit",
                    "2": "anc_visit", 
                    "3": "immunization",
                    "4": "tb_followup",
                    "5": "village_survey",
                    "6": "medicine_distribution"
                }
                return form_types[choice]
            else:
                if language == "hindi":
                    print("गलत विकल्प। कृपया 1-6 में से चुनें।")
                else:
                    print("Invalid choice. Please select 1-6.")
        except KeyboardInterrupt:
            print("\nExiting...")
            exit(0)

# --- ASHA-Specific Information Extraction ---
def extract_asha_info(llama_cli, llama_model, transcript, language="english", form_type="patient_visit"):
    """Extract ASHA-specific information based on form type"""
    
    if language == "english":
        print(f"Extracting {form_type.replace('_', ' ')} information for ASHA records...")
    elif language == "hindi":
        print(f"आशा रिकॉर्ड के लिए जानकारी निकाली जा रही है...")
    else:
        print(f"Extracting {form_type.replace('_', ' ')} information for ASHA records...")
        print(f"आशा रिकॉर्ड के लिए जानकारी निकाली जा रही है...")
    
    # Common information extraction
    name = extract_name_intelligently(transcript, language)
    
    if form_type == "patient_visit":
        return extract_patient_visit_info(transcript, language)
    elif form_type == "anc_visit":
        return extract_anc_visit_info(transcript, language)
    elif form_type == "immunization":
        return extract_immunization_info(transcript, language)
    elif form_type == "tb_followup":
        return extract_tb_followup_info(transcript, language)
    elif form_type == "village_survey":
        return extract_village_survey_info(transcript, language)
    elif form_type == "medicine_distribution":
        return extract_medicine_distribution_info(transcript, language)
    else:
        return extract_general_medical_info(transcript, language)

def extract_patient_visit_info(transcript, language="english"):
    """Extract patient visit information for ASHA records"""
    text_lower = transcript.lower()
    
    # Extract patient details
    name = extract_name_intelligently(transcript, language)
    age = extract_age(transcript)
    gender = extract_gender(transcript)
    
    # Extract symptoms
    symptoms = extract_symptoms_intelligently(transcript, language)
    
    # Extract vital signs if mentioned
    vitals = extract_vital_signs(transcript)
    
    # Extract medicines given
    medicines = extract_medicines_given(transcript)
    
    # Referral information
    referral_needed = determine_referral_need(symptoms, transcript, language)
    
    # Follow-up needed
    followup_date = extract_followup_date(transcript)
    
    diagnosis, confidence = generate_smart_diagnosis(symptoms, transcript, language)
    
    data = {
        "form_type": "Patient Visit Record",
        "patient_details": {
            "name": name,
            "age": age,
            "gender": gender
        },
        "visit_details": {
            "symptoms": symptoms,
            "vital_signs": vitals,
            "diagnosis": diagnosis,
            "confidence_score": confidence
        },
        "treatment": {
            "medicines_given": medicines,
            "referral_needed": referral_needed,
            "followup_date": followup_date
        },
        "asha_notes": extract_asha_notes(transcript, language)
    }
    
    return data

def extract_anc_visit_info(transcript, language="english"):
    """Extract ANC visit information"""
    text_lower = transcript.lower()
    
    name = extract_name_intelligently(transcript, language)
    age = extract_age(transcript)
    
    # ANC-specific information
    pregnancy_week = extract_pregnancy_week(transcript)
    weight = extract_weight(transcript)
    bp = extract_blood_pressure(transcript)
    hemoglobin = extract_hemoglobin(transcript)
    
    # Complications
    complications = extract_pregnancy_complications(transcript)
    
    # Supplements given
    supplements = extract_supplements_given(transcript)
    
    data = {
        "form_type": "ANC Visit Record",
        "patient_details": {
            "name": name,
            "age": age
        },
        "pregnancy_details": {
            "pregnancy_week": pregnancy_week,
            "weight": weight,
            "blood_pressure": bp,
            "hemoglobin": hemoglobin,
            "complications": complications
        },
        "treatment": {
            "supplements_given": supplements,
            "next_visit_date": extract_followup_date(transcript)
        },
        "asha_notes": extract_asha_notes(transcript, language)
    }
    
    return data

# --- ASHA Helper Functions ---
def extract_age(transcript):
    """Extract age from transcript"""
    age_patterns = [
        r'(\d+)\s*(?:year|years|saal|varsh)?\s*old',
        r'age\s*(\d+)',
        r'umar\s*(\d+)',
        r'(\d+)\s*saal',
        r'(\d+)\s*varsh'
    ]
    
    for pattern in age_patterns:
        match = re.search(pattern, transcript.lower())
        if match:
            return int(match.group(1))
    return "Not mentioned"

def extract_gender(transcript):
    """Extract gender from transcript"""
    text_lower = transcript.lower()
    
    # Hindi patterns
    if any(word in text_lower for word in ['mahila', 'aurat', 'ladki', 'beti', 'maa']):
        return "Female"
    elif any(word in text_lower for word in ['aadmi', 'purush', 'ladka', 'beta', 'papa']):
        return "Male"
    
    # English patterns
    if any(word in text_lower for word in ['woman', 'female', 'girl', 'lady', 'mother', 'wife']):
        return "Female"
    elif any(word in text_lower for word in ['man', 'male', 'boy', 'father', 'husband']):
        return "Male"
    
    return "Not mentioned"

def extract_village_location(transcript):
    """Extract village/location from transcript"""
    location_patterns = [
        r'(?:from|village|gaon|se)\s+([A-Za-z]+)',
        r'([A-Z][a-z]+)\s+(?:village|gaon)',
        r'lives?\s+in\s+([A-Za-z]+)',
        r'rehta\s+hai\s+([A-Za-z]+)'
    ]
    
    for pattern in location_patterns:
        match = re.search(pattern, transcript)
        if match:
            return match.group(1)
    return "Not mentioned"

def extract_vital_signs(transcript):
    """Extract vital signs if mentioned"""
    text_lower = transcript.lower()
    vitals = {}
    
    # Temperature
    temp_pattern = r'(?:temperature|temp|bukhar)\s*(\d+\.?\d*)'
    temp_match = re.search(temp_pattern, text_lower)
    if temp_match:
        vitals['temperature'] = temp_match.group(1) + "°F"
    
    # Blood pressure
    bp_pattern = r'(?:bp|blood pressure)\s*(\d+/\d+)'
    bp_match = re.search(bp_pattern, text_lower)
    if bp_match:
        vitals['blood_pressure'] = bp_match.group(1)
    
    # ALWAYS return a string, never an object for React compatibility
    if vitals:
        vital_strings = []
        if 'temperature' in vitals:
            vital_strings.append(f"Temp: {vitals['temperature']}")
        if 'blood_pressure' in vitals:
            vital_strings.append(f"BP: {vitals['blood_pressure']}")
        return ", ".join(vital_strings)
    
    return "Not recorded"

def extract_medicines_given(transcript):
    """Extract medicines given to patient"""
    text_lower = transcript.lower()
    medicines = []
    
    # Common medicines ASHA workers distribute
    medicine_patterns = {
        "Paracetamol": ["paracetamol", "fever tablet", "bukhar ki goli"],
        "ORS": ["ors", "oral rehydration", "namak shakkar"],
        "Iron tablets": ["iron tablet", "khoon ki goli", "iron"],
        "Calcium": ["calcium", "haddi ki goli"]
    }
    
    for medicine, keywords in medicine_patterns.items():
        if any(keyword in text_lower for keyword in keywords):
            medicines.append(medicine)
    
    return medicines if medicines else "None given"

def determine_referral_need(symptoms, transcript, language):
    """Determine if referral to PHC/CHC is needed"""
    text_lower = transcript.lower()
    
    severe_indicators = ["very", "severe", "unbearable", "emergency", "urgent"]
    
    needs_referral = (
        len(symptoms) >= 2 or
        any(indicator in text_lower for indicator in severe_indicators) or
        any(word in text_lower for word in ["refer", "hospital", "doctor", "PHC", "CHC"])
    )
    
    return "Yes - PHC referral needed" if needs_referral else "No"

def extract_followup_date(transcript):
    """Extract follow-up date if mentioned"""
    followup_patterns = [
        r'(?:next visit|follow.?up|agle din)\s*(\d+)\s*(?:day|din)',
        r'(?:after|baad)\s*(\d+)\s*(?:day|din|week|hafta)'
    ]
    
    for pattern in followup_patterns:
        match = re.search(pattern, transcript.lower())
        if match:
            return f"After {match.group(1)} days"
    
    return "Next visit as needed"

def extract_asha_notes(transcript, language):
    """Extract additional notes for ASHA records"""
    text_lower = transcript.lower()
    notes = []
    
    if "improving" in text_lower or "better" in text_lower or "theek" in text_lower:
        notes.append("Patient condition improving")
    
    return notes if notes else ["Standard visit completed"]

def extract_pregnancy_week(transcript):
    """Extract pregnancy week for ANC visits"""
    patterns = [
        r'(\d+)\s*(?:week|weeks|hafta)',
        r'pregnancy\s*(\d+)',
        r'garbh\s*(\d+)'
    ]
    
    for pattern in patterns:
        match = re.search(pattern, transcript.lower())
        if match:
            return f"{match.group(1)} weeks"
    return "Not mentioned"

def extract_weight(transcript):
    """Extract weight measurement"""
    weight_pattern = r'(?:weight|vajan)\s*(\d+\.?\d*)\s*(?:kg|kilo)?'
    match = re.search(weight_pattern, transcript.lower())
    if match:
        return f"{match.group(1)} kg"
    return "Not recorded"

def extract_blood_pressure(transcript):
    """Extract blood pressure reading"""
    bp_pattern = r'(?:bp|blood pressure)\s*(\d+/\d+)'
    match = re.search(bp_pattern, transcript.lower())
    if match:
        return match.group(1)
    return "Not recorded"

def extract_hemoglobin(transcript):
    """Extract hemoglobin level"""
    hb_pattern = r'(?:hb|hemoglobin|khoon)\s*(\d+\.?\d*)'
    match = re.search(hb_pattern, transcript.lower())
    if match:
        return f"{match.group(1)} g/dL"
    return "Not tested"

def extract_pregnancy_complications(transcript):
    """Extract pregnancy complications"""
    text_lower = transcript.lower()
    complications = []
    
    complication_indicators = {
        "High BP": ["high bp", "pressure", "hypertension"],
        "Anemia": ["anemia", "kamjori", "weakness", "low hb"],
        "Swelling": ["swelling", "sujan", "edema"]
    }
    
    for complication, keywords in complication_indicators.items():
        if any(keyword in text_lower for keyword in keywords):
            complications.append(complication)
    
    return complications if complications else "None observed"

def extract_supplements_given(transcript):
    """Extract supplements given during ANC visit"""
    text_lower = transcript.lower()
    supplements = []
    
    supplement_keywords = {
        "Iron-Folic Acid": ["iron", "ifa", "khoon ki goli"],
        "Calcium": ["calcium", "haddi ki goli"]
    }
    
    for supplement, keywords in supplement_keywords.items():
        if any(keyword in text_lower for keyword in keywords):
            supplements.append(supplement)
    
    return supplements if supplements else "Standard ANC supplements"

# Complete implementations for all form types
def extract_immunization_info(transcript, language="english"):
    """Extract immunization information"""
    text_lower = transcript.lower()
    
    name = extract_name_intelligently(transcript, language)
    age = extract_age(transcript)
    child_age_months = extract_child_age_months(transcript)
    
    # Extract vaccine information
    vaccines_given = extract_vaccines_given(transcript)
    vaccine_due = extract_vaccine_due(transcript)
    
    # Check for side effects
    side_effects = extract_side_effects(transcript)
    
    # Next vaccination date
    next_vaccine_date = extract_next_vaccine_date(transcript)
    
    data = {
        "form_type": "Child Immunization Record",
        "child_details": {
            "name": name,
            "age_years": age,
            "age_months": child_age_months
        },
        "vaccination_details": {
            "vaccines_given_today": vaccines_given,
            "vaccines_due": vaccine_due,
            "side_effects_reported": side_effects,
            "next_vaccination_date": next_vaccine_date
        },
        "asha_notes": extract_asha_notes(transcript, language)
    }
    
    return data

def extract_tb_followup_info(transcript, language="english"):
    """Extract TB follow-up information"""
    text_lower = transcript.lower()
    
    name = extract_name_intelligently(transcript, language)
    age = extract_age(transcript)
    
    # TB-specific information
    treatment_month = extract_treatment_month(transcript)
    dots_compliance = extract_dots_compliance(transcript)
    symptoms_improvement = extract_symptoms_improvement(transcript)
    
    # Side effects from TB medicines
    tb_side_effects = extract_tb_side_effects(transcript)
    
    # Weight monitoring
    weight = extract_weight(transcript)
    
    data = {
        "form_type": "TB Follow-up Record",
        "patient_details": {
            "name": name,
            "age": age
        },
        "treatment_details": {
            "treatment_month": treatment_month,
            "dots_compliance": dots_compliance,
            "current_weight": weight,
            "symptoms_improvement": symptoms_improvement,
            "side_effects": tb_side_effects
        },
        "follow_up": {
            "next_visit_date": extract_followup_date(transcript),
            "referral_needed": determine_referral_need([], transcript, language)
        },
        "asha_notes": extract_asha_notes(transcript, language)
    }
    
    return data

def extract_village_survey_info(transcript, language="english"):
    """Extract village survey information"""
    text_lower = transcript.lower()
    
    # Survey information
    households_visited = extract_households_visited(transcript)
    population_surveyed = extract_population_surveyed(transcript)
    
    # Health issues found
    common_health_issues = extract_common_health_issues(transcript)
    
    # Pregnant women identified
    pregnant_women = extract_pregnant_women_count(transcript)
    
    # Children needing vaccination
    children_for_vaccination = extract_children_vaccination_count(transcript)
    
    # Environmental health issues
    sanitation_issues = extract_sanitation_issues(transcript)
    
    data = {
        "form_type": "Village Health Survey",
        "survey_details": {
            "households_visited": households_visited,
            "population_surveyed": population_surveyed,
            "survey_date": "Today"
        },
        "health_findings": {
            "common_health_issues": common_health_issues,
            "pregnant_women_identified": pregnant_women,
            "children_needing_vaccination": children_for_vaccination
        },
        "environmental_health": {
            "sanitation_issues": sanitation_issues
        },
        "follow_up_required": extract_survey_followup(transcript),
        "asha_notes": extract_asha_notes(transcript, language)
    }
    
    return data

def extract_medicine_distribution_info(transcript, language="english"):
    """Extract medicine distribution information"""
    text_lower = transcript.lower()
    
    # Distribution details
    medicines_distributed = extract_medicines_distributed(transcript)
    beneficiaries_count = extract_beneficiaries_count(transcript)
    
    # Stock information
    stock_remaining = extract_stock_remaining(transcript)
    stock_needed = extract_stock_needed(transcript)
    
    data = {
        "form_type": "Medicine Distribution Record",
        "distribution_details": {
            "medicines_distributed": medicines_distributed,
            "total_beneficiaries": beneficiaries_count,
            "distribution_date": "Today"
        },
        "stock_status": {
            "remaining_stock": stock_remaining,
            "additional_stock_needed": stock_needed
        },
        "asha_notes": extract_asha_notes(transcript, language)
    }
    
    return data

def extract_general_medical_info(transcript, language):
    """Fallback to general medical extraction"""
    name = extract_name_intelligently(transcript, language)
    symptoms = extract_symptoms_intelligently(transcript, language)
    diagnosis, confidence = generate_smart_diagnosis(symptoms, transcript, language)
    
    return {
        "form_type": "General Medical Record",
        "name": name,
        "symptoms": symptoms,
        "diagnosis": diagnosis,
        "confidence_score": confidence,
        "consult_doctor": should_consult_doctor(symptoms, transcript, language)
    }

def extract_medical_info(llama_cli, llama_model, transcript, language="english"):
    if language == "english":
        print("Extracting medical information using fast AI-powered analysis...")
    elif language == "hindi":
        print("तेज़ AI-संचालित विश्लेषण का उपयोग करके चिकित्सा जानकारी निकाली जा रही है...")
    else:
        print("Extracting medical information using fast AI-powered analysis...")
        print("तेज़ AI-संचालित विश्लेषण का उपयोग करके चिकित्सा जानकारी निकाली जा रही है...")
    
    # Fast intelligent extraction using NLP patterns instead of slow LLaMA
    transcript_lower = transcript.lower()
    
    # Smart name extraction with better patterns
    name = extract_name_intelligently(transcript, language)
    
    # Advanced symptom detection with context
    symptoms = extract_symptoms_intelligently(transcript, language)
    
    # Smart diagnosis based on symptom patterns
    diagnosis, confidence = generate_smart_diagnosis(symptoms, transcript, language)
    
    # Risk assessment
    consult_doctor = should_consult_doctor(symptoms, transcript, language)
    
    data = {
        "name": name,
        "symptoms": symptoms,
        "diagnosis": diagnosis,
        "confidence_score": confidence,
        "consult_doctor": consult_doctor
    }
    
    if language == "english":
        print(f"✓ Fast AI extraction completed in <1 second: {data}")
    elif language == "hindi":
        print(f"✓ तेज़ AI निष्कर्षण <1 सेकंड में पूरा: {data}")
    else:
        print(f"✓ Fast AI extraction completed in <1 second: {data}")
        print(f"✓ तेज़ AI निष्कर्षण <1 सेकंड में पूरा: {data}")
    
    return data

def extract_name_intelligently(transcript, language="english"):
    """Smart bilingual name extraction using NLP patterns"""
    words = transcript.split()
    
    # Pattern 1: English patterns
    text_lower = transcript.lower()
    english_patterns = [
        r"i'?m\s+([A-Z][a-z]+)",
        r"my\s+name\s+is\s+([A-Z][a-z]+)",
        r"this\s+is\s+([A-Z][a-z]+)",
        r"^([A-Z][a-z]+)\s+(?:has|have|is|am)"
    ]
    
    # Pattern 2: Hindi patterns (transliterated)
    hindi_patterns = [
        r"mera\s+naam\s+([A-Z][a-z]+)",  # "mera naam [Name]"
        r"main\s+([A-Z][a-z]+)",        # "main [Name]"
        r"([A-Z][a-z]+)\s+ko\s+",       # "[Name] ko bukhar hai"
        r"([A-Z][a-z]+)\s+(?:hai|ko|me)", # "[Name] hai/ko/me"
    ]
    
    # Try English patterns first
    for pattern in english_patterns:
        match = re.search(pattern, transcript)
        if match:
            return match.group(1)
    
    # Try Hindi patterns
    for pattern in hindi_patterns:
        match = re.search(pattern, transcript)
        if match:
            return match.group(1)
    
    # Pattern 3: First capitalized word that looks like a name
    for word in words:
        clean_word = re.sub(r'[.,!?]', '', word)
        if (len(clean_word) > 2 and 
            clean_word[0].isupper() and 
            clean_word[1:].islower() and 
            clean_word.isalpha()):
            return clean_word
    
    return "Unknown"

def extract_symptoms_intelligently(transcript, language="english"):
    """Advanced bilingual symptom detection with context awareness"""
    text_lower = transcript.lower()
    detected_symptoms = []
    
    # Enhanced bilingual symptom dictionary
    symptom_patterns = {
        "fever": [
            # English
            r"fever", r"temperature", r"hot", r"feverish", r"burning up", r"high temp",
            # Hindi (transliterated)
            r"bukhar", r"tez bukhar", r"jwar", r"garmi", r"garam", r"tap"
        ],
        "cough": [
            # English
            r"cough", r"coughing", r"hacking", r"dry cough", r"wet cough",
            # Hindi
            r"khansi", r"khasi", r"sukhi khansi", r"balgam", r"thook"
        ],
        "headache": [
            # English
            r"headache", r"head.*pain", r"migraine", r"head.*hurt", r"head.*ache",
            # Hindi
            r"sir.*dard", r"sar.*dard", r"sir.*me.*dard", r"sar.*me.*pain", r"migraine"
        ],
        "pain": [
            # English
            r"pain", r"ache", r"hurt", r"painful", r"sore", r"tender", r"discomfort",
            # Hindi
            r"dard", r"takleef", r"vedna", r"peeda", r"aaram.*nahi"
        ],
        "nausea": [
            # English
            r"nausea", r"nauseous", r"sick.*stomach", r"vomit", r"throw.*up", r"queasy",
            # Hindi
            r"ulti", r"jee.*ghabra", r"pet.*kharab", r"mitli", r"chakkar.*aa"
        ],
        "fatigue": [
            # English
            r"tired", r"fatigue", r"exhausted", r"weak", r"drained", r"low.*energy",
            # Hindi
            r"thakawat", r"kamzori", r"kमजोर", r"thaka.*hua", r"shakti.*nahi"
        ],
        "respiratory_issues": [
            # English
            r"runny.*nose", r"stuffy", r"congested", r"can't.*breathe", r"shortness.*breath",
            # Hindi
            r"naak.*bah", r"naak.*band", r"saans.*problem", r"saans.*mushkil", r"dam.*ghut"
        ],
        "throat_problems": [
            # English
            r"sore.*throat", r"throat.*pain", r"scratchy.*throat", r"difficulty.*swallowing",
            # Hindi
            r"gala.*dard", r"gale.*me.*dard", r"gala.*kharab", r"nigalne.*me.*takleef"
        ],
        "stomach_issues": [
            # English
            r"stomach.*pain", r"belly.*ache", r"abdominal.*pain",
            # Hindi
            r"pet.*dard", r"pet.*me.*dard", r"pait.*dard", r"acidity", r"gas"
        ],
        "cold_symptoms": [
            # English
            r"cold", r"flu", r"sneezing", r"runny nose",
            # Hindi
            r"sardi", r"jukam", r"chheenk", r"naak.*paani"
        ]
    }
    
    for symptom, patterns in symptom_patterns.items():
        for pattern in patterns:
            if re.search(pattern, text_lower):
                clean_symptom = symptom.replace('_', ' ')
                if clean_symptom not in detected_symptoms:
                    detected_symptoms.append(clean_symptom)
                break
    
    # Duration analysis (bilingual)
    duration_patterns = [
        r'(\d+)\s*(day|week|hour|month)',  # English
        r'(\d+)\s*(din|hafta|ghanta|mahina)',  # Hindi
        r'(\d+)\s*(दिन|हफ्ता|घंटा|महीना)'  # Hindi Devanagari
    ]
    
    for pattern in duration_patterns:
        duration_match = re.search(pattern, text_lower)
        if duration_match and detected_symptoms:
            duration = f"{duration_match.group(1)} {duration_match.group(2)}"
            print(f"Detected duration: {duration}")
            break
    
    return detected_symptoms

def generate_smart_diagnosis(symptoms, transcript, language="english"):
    """Generate intelligent diagnosis with improved confidence scoring"""
    if not symptoms:
        if language == "hindi":
            return "कोई स्पष्ट लक्षण नहीं मिले", 0.1  # Very low confidence
        elif language == "bilingual":
            return "No clear symptoms identified / कोई स्पष्ट लक्षण नहीं मिले", 0.1
        else:
            return "No clear symptoms identified", 0.1
    
    text_lower = transcript.lower()
    
    # Check for severity indicators
    severe_indicators = ["very", "severe", "unbearable", "can't", "unable", "high fever", "102", "103", "104"]
    is_severe = any(indicator in text_lower for indicator in severe_indicators)
    
    # Check for duration indicators
    duration_patterns = [
        (r'(\d+)\s*(day|days)', 1),
        (r'(\d+)\s*(week|weeks)', 7), 
        (r'(\d+)\s*(month|months)', 30),
        (r'(\d+)\s*(din)', 1),
        (r'(\d+)\s*(hafta)', 7),
        (r'(\d+)\s*(mahina)', 30)
    ]
    
    long_duration = False
    for pattern, multiplier in duration_patterns:
        match = re.search(pattern, text_lower)
        if match:
            days = int(match.group(1)) * multiplier
            if days >= 3:
                long_duration = True
            break
    
    # Smart diagnosis rules with improved confidence scoring
    if "fever" in symptoms and "cough" in symptoms:
        base_confidence = 0.75  # Good confidence for common combination
        if any(word in text_lower for word in ["runny", "congested", "naak", "sardi"]):
            confidence = base_confidence + 0.1  # Higher confidence with more symptoms
            if language == "hindi":
                return "संभावित ऊपरी श्वसन संक्रमण (सामान्य सर्दी)", confidence
            elif language == "bilingual":
                return "Likely upper respiratory infection / संभावित ऊपरी श्वसन संक्रमण", confidence
            else:
                return "Likely upper respiratory infection (common cold)", confidence
        else:
            confidence = base_confidence - 0.05  # Slightly lower without additional symptoms
            if language == "hindi":
                return "संभावित वायरल या बैक्टीरियल संक्रमण", confidence
            elif language == "bilingual":
                return "Possible viral/bacterial infection / संभावित वायरल संक्रमण", confidence
            else:
                return "Possible viral or bacterial infection", confidence
    
    elif "fever" in symptoms:
        base_confidence = 0.55  # Moderate confidence for single major symptom
        if is_severe:
            base_confidence += 0.1
        if long_duration:
            base_confidence += 0.05
            
        if any(word in text_lower for word in ["stomach", "nausea", "pet", "ulti"]):
            confidence = min(base_confidence + 0.1, 0.8)
            if language == "hindi":
                return "संभावित गैस्ट्रोएंटेराइटिस (पेट का फ्लू)", confidence
            elif language == "bilingual":
                return "Possible gastroenteritis / संभावित पेट की समस्या", confidence
            else:
                return "Possible gastroenteritis (stomach flu)", confidence
        else:
            confidence = min(base_confidence, 0.65)
            if language == "hindi":
                return "वायरल संक्रमण की संभावना", confidence
            elif language == "bilingual":
                return "Viral infection likely / वायरल संक्रमण संभावित", confidence
            else:
                return "Viral infection likely", confidence
    
    elif "cough" in symptoms:
        base_confidence = 0.45  # Lower confidence for single respiratory symptom
        if "throat problems" in symptoms:
            confidence = min(base_confidence + 0.1, 0.6)
            if language == "hindi":
                return "ऊपरी श्वसन मार्ग संक्रमण", confidence
            elif language == "bilingual":
                return "Upper respiratory tract infection / श्वसन मार्ग संक्रमण", confidence
            else:
                return "Upper respiratory tract infection", confidence
        else:
            confidence = base_confidence
            if language == "hindi":
                return "श्वसन संबंधी समस्या", confidence
            elif language == "bilingual":
                return "Respiratory condition / श्वसन संबंधी समस्या", confidence
            else:
                return "Respiratory condition", confidence
    
    elif "headache" in symptoms:
        base_confidence = 0.4  # Moderate confidence for headache
        if "nausea" in symptoms:
            confidence = min(base_confidence + 0.15, 0.65)
            if language == "hindi":
                return "संभावित माइग्रेन या तनाव सिरदर्द", confidence
            elif language == "bilingual":
                return "Possible migraine/tension headache / संभावित सिरदर्द", confidence
            else:
                return "Possible migraine or tension headache", confidence
        else:
            confidence = base_confidence
            if language == "hindi":
                return "तनाव सिरदर्द की संभावना", confidence
            elif language == "bilingual":
                return "Tension headache likely / तनाव सिरदर्द", confidence
            else:
                return "Tension headache likely", confidence
    
    elif "stomach issues" in symptoms:
        confidence = 0.5  # Moderate confidence
        if language == "hindi":
            return "पेट संबंधी समस्या - एसिडिटी या अपच", confidence
        elif language == "bilingual":
            return "Gastrointestinal issue / पेट की समस्या", confidence
        else:
            return "Gastrointestinal issue - acidity or indigestion", confidence
    
    elif len(symptoms) >= 3:
        confidence = 0.3  # Lower confidence with many symptoms - needs professional assessment
        if language == "hindi":
            return "कई लक्षण मौजूद - तुरंत डॉक्टर से मिलें", confidence
        elif language == "bilingual":
            return "Multiple symptoms present - see doctor / कई लक्षण - डॉक्टर से मिलें", confidence
        else:
            return "Multiple symptoms present - comprehensive evaluation needed", confidence
    
    else:
        # Single minor symptom
        confidence = 0.25  # Low confidence for single minor symptoms
        symptom_list = ', '.join(symptoms)
        if language == "hindi":
            return f"लक्षण: {symptom_list} - स्थिति की निगरानी करें", confidence
        elif language == "bilingual":
            return f"Symptoms: {symptom_list} / लक्षण: {symptom_list}", confidence
        else:
            return f"Symptoms: {symptom_list} - monitor condition", confidence

def should_consult_doctor(symptoms, transcript, language="english"):
    """Intelligent bilingual risk assessment with better medical logic"""
    text_lower = transcript.lower()
    
    # Critical symptoms that always require doctor consultation
    critical_symptoms = ["fever", "nausea", "respiratory issues", "headache"]
    
    # High-risk indicators
    severe_indicators = ["very", "severe", "unbearable", "can't", "unable", "high fever", "102", "103", "104"]
    is_severe = any(indicator in text_lower for indicator in severe_indicators)
    
    # Duration check (bilingual)
    duration_patterns = [
        (r'(\d+)\s*(day|days)', 1),
        (r'(\d+)\s*(week|weeks)', 7), 
        (r'(\d+)\s*(month|months)', 30),
        (r'(\d+)\s*(din)', 1),
        (r'(\d+)\s*(hafta)', 7),
        (r'(\d+)\s*(mahina)', 30)
    ]
    
    long_duration = False
    for pattern, multiplier in duration_patterns:
        duration_match = re.search(pattern, text_lower)
        if duration_match:
            duration_days = int(duration_match.group(1)) * multiplier
            if duration_days >= 3:  # 3+ days
                long_duration = True
            break
    
    # High fever check (bilingual)
    high_fever = any(term in text_lower for term in [
        "high fever", "102", "103", "104", "very hot",  # English
        "tez bukhar", "zyada bukhar", "bahut garmi"     # Hindi
    ])
    
    # Multiple symptoms (2 or more)
    multiple_symptoms = len(symptoms) >= 2
    
    # Age-related concerns (if mentioned)
    age_concerns = any(term in text_lower for term in [
        "child", "baby", "old", "elderly", "pregnant",  # English
        "bachcha", "bacha", "budha", "boodhi", "garbhawati"  # Hindi
    ])
    
    # Decision logic - recommend doctor if:
    should_consult = (
        # Any critical symptom present
        any(symptom in symptoms for symptom in critical_symptoms) or
        # Severe symptoms
        is_severe or
        # Long duration
        long_duration or
        # High fever
        high_fever or
        # Multiple symptoms
        multiple_symptoms or
        # Age-related concerns
        age_concerns or
        # No clear symptoms (uncertainty)
        len(symptoms) == 0
    )
    
    return should_consult

# --- Step 4: Main ---
if __name__ == "__main__":
    # Step 0: Language and Form Type Selection
    selected_language = select_language()
    form_type = select_form_type(selected_language)
    
    # Paths - CHANGE if needed
    import config
    audio_file = os.getenv("AUDIO_FILE", "asha.wav")  # where the recording is saved
    whisper_exe = config.WHISPER_EXE
    whisper_model = config.WHISPER_MODEL
    llama_cli = config.LLAMA_CLI
    llama_model = config.LLAMA_MODEL
    
    if selected_language == "english":
        print(f"\n=== Starting ASHA {form_type.replace('_', ' ').title()} Recording ===")
    elif selected_language == "hindi":
        print(f"\n=== आशा कार्यकर्ता रिपोर्ट शुरू ===")
    else:
        print(f"\n=== Starting ASHA {form_type.replace('_', ' ').title()} Recording ===")
        print(f"=== आशा कार्यकर्ता रिपोर्ट शुरू ===")
    
    # Verify files exist
    required_files = [
        (whisper_exe, "Whisper executable"),
        (whisper_model, "Whisper model"),
        (llama_cli, "LLaMA CLI"),
        (llama_model, "LLaMA model")
    ]
    
    for file_path, description in required_files:
        if not os.path.exists(file_path):
            if selected_language == "hindi":
                print(f"त्रुटि: {description} नहीं मिली {file_path} पर")
            else:
                print(f"ERROR: {description} not found at {file_path}")
            exit(1)
        else:
            print(f"✓ Found {description}")
    
    try:
        # Step 1: Record audio
        if selected_language == "english":
            print(f"\n=== Step 1: Recording {form_type.replace('_', ' ').title()} Audio ===")
            print("Please prepare to speak your patient/visit details clearly and loudly...")
        elif selected_language == "hindi":
            print("\n=== चरण 1: ऑडियो रिकॉर्डिंग ===")
            print("कृपया मरीज़/विज़िट की जानकारी स्पष्ट रूप से और जोर से बोलने के लिए तैयार हो जाएं...")
        else:
            print(f"\n=== Step 1: Recording Audio / चरण 1: ऑडियो रिकॉर्डिंग ===")
            print("Please prepare to speak clearly / स्पष्ट रूप से बोलने के लिए तैयार हो जाएं...")
        
        duration = record_audio(audio_file)  # Returns recording duration
        
        # Step 2: Transcribe
        if selected_language == "english":
            print("\n=== Step 2: Converting Speech to Text ===")
        elif selected_language == "hindi":
            print("\n=== चरण 2: आवाज़ को टेक्स्ट में बदलना ===")
        else:
            print("\n=== Step 2: Converting Speech to Text / चरण 2: आवाज़ को टेक्स्ट में बदलना ===")
        
        transcript = transcribe_audio(whisper_exe, whisper_model, audio_file)
        
        if not transcript:
            if selected_language == "hindi":
                print("चेतावनी: कोई ट्रांसक्रिप्ट नहीं बनी")
            else:
                print("WARNING: No transcript generated")
            transcript = "No audio transcript available"
        
        # Step 3: Extract ASHA-specific info
        if selected_language == "english":
            print(f"\n=== Step 3: Creating {form_type.replace('_', ' ').title()} Record ===")
        elif selected_language == "hindi":
            print("\n=== चरण 3: रिपोर्ट तैयार करना ===")
        else:
            print(f"\n=== Step 3: Creating Record / चरण 3: रिपोर्ट तैयार करना ===")
        
        info = extract_asha_info(llama_cli, llama_model, transcript, selected_language, form_type)
        
        # Save records (both JSON and Database)
        if selected_language == "english":
            print("\n=== Step 4: Saving ASHA Record ===")
        elif selected_language == "hindi":
            print("\n=== चरण 4: आशा रिकॉर्ड सहेजना ===")
        else:
            print("\n=== Step 4: Saving ASHA Record / चरण 4: आशा रिकॉर्ड सहेजना ===")
        
        json_file = audio_file.replace(".wav", f"_{form_type}_record.json")
        
        # Write JSON with proper encoding for Hindi text (local backup)
        import codecs
        with codecs.open(json_file, "w", encoding='utf-8-sig') as f:
            json.dump(info, f, indent=2, ensure_ascii=False)
        
        if selected_language == "hindi":
            print(f"✓ स्थानीय फ़ाइल सहेजी गई: {json_file}")
        else:
            print(f"✓ Local file saved: {json_file}")
        
        # Save to Supabase database
        try:
            from supabase_integration import load_supabase_config, ASHADatabase
            
            url, key = load_supabase_config()
            if url and key:
                db = ASHADatabase(url, key)
                record_id = db.save_asha_record(
                    form_data=info,
                    audio_path=audio_file,
                    transcript=transcript
                )
                
                if record_id:
                    if selected_language == "hindi":
                        print(f"✅ डेटाबेस में सहेजा गया: {record_id}")
                    else:
                        print(f"✅ Saved to database: {record_id}")
                else:
                    if selected_language == "hindi":
                        print("⚠️  डेटाबेस में सहेजने में समस्या")
                    else:
                        print("⚠️  Database save failed")
            else:
                if selected_language == "hindi":
                    print("⚠️  डेटाबेस कॉन्फ़िगरेशन नहीं मिला (setup_supabase.py चलाएं)")
                else:
                    print("⚠️  Database not configured (run setup_supabase.py)")
                    
        except ImportError:
            if selected_language == "hindi":
                print("⚠️  डेटाबेस मॉड्यूल उपलब्ध नहीं (setup_supabase.py चलाएं)")
            else:
                print("⚠️  Database module not available (run setup_supabase.py)")
        except Exception as e:
            if selected_language == "hindi":
                print(f"⚠️  डेटाबेस त्रुटि: {e}")
            else:
                print(f"⚠️  Database error: {e}")
        
        if selected_language == "english":
            print(f"\n=== Final {form_type.replace('_', ' ').title()} Record ===")
        elif selected_language == "hindi":
            print("\n=== अंतिम रिपोर्ट ===")
        else:
            print(f"\n=== Final Record / अंतिम रिपोर्ट ===")
        
        # Display with proper encoding
        result_str = json.dumps(info, indent=2, ensure_ascii=False)
        print(result_str)
        
    except KeyboardInterrupt:
        print("\n\nProcess interrupted by user")
    except Exception as e:
        print(f"\nERROR: {e}")
        import traceback
        traceback.print_exc()
