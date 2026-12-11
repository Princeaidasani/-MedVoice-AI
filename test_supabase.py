#!/usr/bin/env python3
"""
Test script for Supabase integration with ASHA Worker System
This script tests database connectivity and record saving
"""

import json
import sys
import os

def test_supabase_integration():
    """Test Supabase database integration"""
    print("🧪 Testing Supabase Integration")
    print("=" * 40)
    
    try:
        # Import Supabase integration
        from supabase_integration import load_supabase_config, ASHADatabase
        
        # Load configuration
        print("📋 Loading Supabase configuration...")
        url, key = load_supabase_config()
        
        if not url or not key:
            print("❌ Supabase configuration not found!")
            print("Please run: python setup_supabase.py")
            return False
        
        print("✅ Configuration loaded")
        
        # Initialize database
        print("🔗 Connecting to Supabase...")
        db = ASHADatabase(url, key)
        print("✅ Connected to Supabase")
        
        # Test with sample data
        print("\n📝 Testing record saving...")
        
        # Sample patient visit record
        sample_record = {
            "form_type": "Patient Visit Record",
            "patient_details": {
                "name": "Test Patient",
                "age": 35,
                "gender": "Male"
            },
            "visit_details": {
                "symptoms": ["fever", "headache"],
                "vital_signs": "BP: 120/80",
                "diagnosis": "Viral fever",
                "confidence_score": 0.8
            },
            "treatment": {
                "medicines_given": ["Paracetamol"],
                "referral_needed": "No",
                "followup_date": "Next week"
            },
            "asha_notes": ["Test record from integration test"]
        }
        
        # Save record
        record_id = db.save_asha_record(
            form_data=sample_record,
            asha_worker_id=None,
            audio_path="test_audio.wav",
            transcript="This is a test transcript"
        )
        
        if record_id:
            print(f"✅ Test record saved with ID: {record_id}")
            
            # Test retrieval
            print("\n📊 Testing record retrieval...")
            recent_records = db.get_records_by_form_type("Patient Visit Record")
            print(f"✅ Retrieved {len(recent_records)} patient visit records")
            
            # Test statistics
            stats = db.get_statistics()
            if stats:
                print("✅ Statistics retrieved:")
                print(f"   Total records: {stats['total_records']}")
                print(f"   Form types: {stats['records_by_form_type']}")
            
            print("\n🎉 All tests passed!")
            print("✅ Supabase integration is working correctly!")
            return True
        else:
            print("❌ Failed to save test record")
            return False
            
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("Please run: python setup_supabase.py")
        return False
    except Exception as e:
        print(f"❌ Test failed: {e}")
        return False

def test_all_form_types():
    """Test saving all ASHA form types"""
    print("\n🧪 Testing All Form Types")
    print("=" * 40)
    
    try:
        from supabase_integration import load_supabase_config, ASHADatabase
        
        url, key = load_supabase_config()
        db = ASHADatabase(url, key)
        
        # Test data for all form types
        test_forms = [
            {
                "form_type": "Patient Visit Record",
                "patient_details": {"name": "John Doe", "age": 45, "gender": "Male"},
                "visit_details": {"symptoms": ["fever"], "confidence_score": 0.7},
                "treatment": {"medicines_given": ["Paracetamol"], "referral_needed": "No"}
            },
            {
                "form_type": "ANC Visit Record",
                "patient_details": {"name": "Jane Smith", "age": 28},
                "pregnancy_details": {"pregnancy_week": 20, "weight": "60 kg"},
                "treatment": {"supplements_given": ["Iron tablets"]}
            },
            {
                "form_type": "Child Immunization Record",
                "child_details": {"name": "Baby Alex", "age_months": 6},
                "vaccination_details": {"vaccines_given_today": ["DPT"], "side_effects_reported": []}
            },
            {
                "form_type": "TB Follow-up Record",
                "patient_details": {"name": "Bob Wilson", "age": 55},
                "treatment_details": {"treatment_month": 3, "dots_compliance": "Regular"},
                "follow_up": {"next_visit_date": "Next month"}
            },
            {
                "form_type": "Village Health Survey",
                "survey_details": {"households_visited": 25, "population_surveyed": 100},
                "health_findings": {"pregnant_women_identified": 3},
                "environmental_health": {"sanitation_issues": ["dirty_water"]}
            },
            {
                "form_type": "Medicine Distribution Record",
                "distribution_details": {"medicines_distributed": ["Paracetamol"], "total_beneficiaries": 10},
                "stock_status": {"remaining_stock": {"paracetamol": 50}}
            }
        ]
        
        success_count = 0
        for i, form_data in enumerate(test_forms, 1):
            print(f"\n{i}. Testing {form_data['form_type']}...")
            record_id = db.save_asha_record(form_data)
            if record_id:
                print(f"   ✅ Saved with ID: {record_id}")
                success_count += 1
            else:
                print(f"   ❌ Failed to save")
        
        print(f"\n📊 Results: {success_count}/{len(test_forms)} form types saved successfully")
        
        if success_count == len(test_forms):
            print("🎉 All form types working perfectly!")
            return True
        else:
            print("⚠️  Some form types had issues")
            return False
            
    except Exception as e:
        print(f"❌ Form type test failed: {e}")
        return False

def main():
    """Main test function"""
    print("🏥 ASHA Worker System - Supabase Integration Test")
    print("=" * 60)
    
    # Basic integration test
    if not test_supabase_integration():
        print("\n❌ Basic integration test failed")
        sys.exit(1)
    
    # All form types test
    if not test_all_form_types():
        print("\n⚠️  Some form type tests failed")
    
    print("\n✅ Supabase integration testing completed!")
    print("🚀 Your ASHA system is ready to use with Supabase database!")

if __name__ == "__main__":
    main()