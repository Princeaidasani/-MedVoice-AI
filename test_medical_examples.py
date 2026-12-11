#!/usr/bin/env python3
"""
Test script to demonstrate improved confidence scoring and bilingual support
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from process_audio_llama import extract_medical_info

def test_medical_scenarios():
    print("🧪 TESTING MEDICAL SCENARIOS")
    print("="*50)
    
    # Test cases with different confidence levels
    test_cases = [
        {
            "transcript": "Alice has fever and cough since 3 days",
            "language": "english",
            "expected_confidence": "High (0.7+)"
        },
        {
            "transcript": "Ram ko bukhar hai",
            "language": "hindi", 
            "expected_confidence": "Medium (0.5-0.7)"
        },
        {
            "transcript": "John just has a mild headache",
            "language": "english",
            "expected_confidence": "Low (0.4-)"
        },
        {
            "transcript": "Sita ko bahut tez bukhar aur ulti ho rahi hai",
            "language": "hindi",
            "expected_confidence": "High (0.7+)"
        },
        {
            "transcript": "No symptoms mentioned here",
            "language": "english",
            "expected_confidence": "Very Low (0.1)"
        }
    ]
    
    for i, case in enumerate(test_cases, 1):
        print(f"\n--- Test Case {i} ---")
        print(f"Input: {case['transcript']}")
        print(f"Language: {case['language']}")
        print(f"Expected: {case['expected_confidence']}")
        
        # Call the medical extraction function
        result = extract_medical_info("", "", case['transcript'], case['language'])
        
        print(f"Result: {result['diagnosis']}")
        print(f"Confidence: {result['confidence_score']:.2f}")
        print(f"Consult Doctor: {result['consult_doctor']}")
        
        # Determine confidence category
        conf = result['confidence_score']
        if conf >= 0.7:
            category = "High"
        elif conf >= 0.5:
            category = "Medium"
        elif conf >= 0.3:
            category = "Low"
        else:
            category = "Very Low"
        
        print(f"Confidence Category: {category}")
        print("-" * 30)

if __name__ == "__main__":
    test_medical_scenarios()