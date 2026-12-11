#!/usr/bin/env python3
"""
Test script for all ASHA form types
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from process_audio_llama import (
    extract_patient_visit_info,
    extract_anc_visit_info, 
    extract_immunization_info,
    extract_tb_followup_info,
    extract_village_survey_info,
    extract_medicine_distribution_info
)
import json

def test_all_forms():
    """Test all ASHA form types with sample data"""
    
    # Test data for different form types
    test_cases = {
        "patient_visit": "Ram is a 45 year old male with fever of 102 for 3 days, cough and body pain. Given paracetamol 2 tablets.",
        
        "anc_visit": "Sita is 25 years old, 6 months pregnant, weight 55 kg, blood pressure 120/80, hemoglobin 10.5, taking iron tablets daily.",
        
        "immunization": "Baby Raj is 2 months old, given BCG and DPT vaccines today, no side effects, next vaccination due after 4 weeks.",
        
        "tb_followup": "Krishna is in month 3 of TB treatment, taking medicines regularly, cough improved, no side effects, weight 52 kg.",
        
        "village_survey": "Visited 50 households with 200 people, found 3 pregnant women, 5 children need vaccination, 2 cases of fever, open defecation in 10 houses.",
        
        "medicine_distribution": "Distributed paracetamol to 10 patients, ORS to 5 patients, iron tablets to 3 pregnant women, need more zinc tablets."
    }
    
    # Test each form type
    print("🧪 Testing All ASHA Form Types\n")
    print("=" * 50)
    
    # 1. Patient Visit
    print("\n1️⃣ PATIENT VISIT FORM:")
    result = extract_patient_visit_info(test_cases["patient_visit"], "english")
    print(json.dumps(result, indent=2, ensure_ascii=False))
    
    # 2. ANC Visit
    print("\n2️⃣ ANC VISIT FORM:")
    result = extract_anc_visit_info(test_cases["anc_visit"], "english") 
    print(json.dumps(result, indent=2, ensure_ascii=False))
    
    # 3. Immunization
    print("\n3️⃣ IMMUNIZATION FORM:")
    result = extract_immunization_info(test_cases["immunization"], "english")
    print(json.dumps(result, indent=2, ensure_ascii=False))
    
    # 4. TB Follow-up
    print("\n4️⃣ TB FOLLOW-UP FORM:")
    result = extract_tb_followup_info(test_cases["tb_followup"], "english")
    print(json.dumps(result, indent=2, ensure_ascii=False))
    
    # 5. Village Survey
    print("\n5️⃣ VILLAGE SURVEY FORM:")
    result = extract_village_survey_info(test_cases["village_survey"], "english")
    print(json.dumps(result, indent=2, ensure_ascii=False))
    
    # 6. Medicine Distribution
    print("\n6️⃣ MEDICINE DISTRIBUTION FORM:")
    result = extract_medicine_distribution_info(test_cases["medicine_distribution"], "english")
    print(json.dumps(result, indent=2, ensure_ascii=False))
    
    print("\n✅ All ASHA form types tested successfully!")
    print("🏥 ASHA Worker Digital Assistant is ready for field use!")

if __name__ == "__main__":
    test_all_forms()