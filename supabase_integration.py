"""
Supabase Database Integration for ASHA Worker System
This module handles all database operations for storing ASHA medical records
"""

import os
from supabase import create_client, Client
import json
from datetime import datetime
import uuid

class ASHADatabase:
    def __init__(self, supabase_url: str, supabase_key: str):
        """Initialize Supabase client"""
        self.supabase: Client = create_client(supabase_url, supabase_key)
        
    def create_tables(self):
        """Create necessary tables for ASHA records"""
        # This would typically be done via Supabase dashboard or SQL
        # Here we define the table structure for reference
        
        tables_sql = """
        -- ASHA Workers table
        CREATE TABLE IF NOT EXISTS asha_workers (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            phone VARCHAR(15),
            village VARCHAR(100),
            district VARCHAR(100),
            state VARCHAR(50),
            created_at TIMESTAMP DEFAULT NOW()
        );
        
        -- Main ASHA Records table
        CREATE TABLE IF NOT EXISTS asha_records (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            asha_worker_id UUID REFERENCES asha_workers(id),
            form_type VARCHAR(50) NOT NULL,
            patient_name VARCHAR(100),
            patient_age INTEGER,
            patient_gender VARCHAR(10),
            record_data JSONB NOT NULL,
            confidence_score DECIMAL(3,2),
            audio_file_path VARCHAR(500),
            transcript TEXT,
            language VARCHAR(20) DEFAULT 'english',
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
        );
        
        -- Patient Visit Records
        CREATE TABLE IF NOT EXISTS patient_visits (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            record_id UUID REFERENCES asha_records(id),
            symptoms TEXT[],
            vital_signs VARCHAR(200),
            diagnosis VARCHAR(200),
            medicines_given TEXT[],
            referral_needed BOOLEAN DEFAULT FALSE,
            followup_date VARCHAR(100),
            created_at TIMESTAMP DEFAULT NOW()
        );
        
        -- ANC Visit Records
        CREATE TABLE IF NOT EXISTS anc_visits (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            record_id UUID REFERENCES asha_records(id),
            pregnancy_week INTEGER,
            weight VARCHAR(20),
            blood_pressure VARCHAR(20),
            hemoglobin VARCHAR(20),
            complications TEXT[],
            supplements_given TEXT[],
            next_visit_date VARCHAR(100),
            created_at TIMESTAMP DEFAULT NOW()
        );
        
        -- Immunization Records
        CREATE TABLE IF NOT EXISTS immunizations (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            record_id UUID REFERENCES asha_records(id),
            child_age_months INTEGER,
            vaccines_given TEXT[],
            vaccines_due TEXT[],
            side_effects TEXT[],
            next_vaccine_date VARCHAR(100),
            created_at TIMESTAMP DEFAULT NOW()
        );
        
        -- TB Follow-up Records
        CREATE TABLE IF NOT EXISTS tb_followups (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            record_id UUID REFERENCES asha_records(id),
            treatment_month INTEGER,
            dots_compliance VARCHAR(20),
            symptoms_improvement VARCHAR(50),
            side_effects TEXT[],
            current_weight VARCHAR(20),
            next_visit_date VARCHAR(100),
            created_at TIMESTAMP DEFAULT NOW()
        );
        
        -- Village Survey Records
        CREATE TABLE IF NOT EXISTS village_surveys (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            record_id UUID REFERENCES asha_records(id),
            households_visited INTEGER,
            population_surveyed INTEGER,
            pregnant_women_identified INTEGER,
            children_needing_vaccination INTEGER,
            common_health_issues TEXT[],
            sanitation_issues TEXT[],
            follow_up_required VARCHAR(100),
            created_at TIMESTAMP DEFAULT NOW()
        );
        
        -- Medicine Distribution Records
        CREATE TABLE IF NOT EXISTS medicine_distributions (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            record_id UUID REFERENCES asha_records(id),
            medicines_distributed TEXT[],
            total_beneficiaries INTEGER,
            remaining_stock JSONB,
            additional_stock_needed VARCHAR(200),
            created_at TIMESTAMP DEFAULT NOW()
        );
        """
        
        print("📋 Table structure defined. Please create these tables in Supabase dashboard.")
        return tables_sql
    
    def save_asha_record(self, form_data: dict, asha_worker_id: str = None, audio_path: str = None, transcript: str = None):
        """Save ASHA record to database"""
        try:
            # Generate unique ID for this record
            record_id = str(uuid.uuid4())
            
            # Extract common fields
            form_type = form_data.get('form_type', 'Unknown')
            patient_name = self._extract_patient_name(form_data)
            patient_age = self._extract_patient_age(form_data)
            patient_gender = self._extract_patient_gender(form_data)
            confidence_score = self._extract_confidence_score(form_data)
            
            # Main record
            main_record = {
                'id': record_id,
                'asha_worker_id': asha_worker_id,
                'form_type': form_type,
                'patient_name': patient_name,
                'patient_age': patient_age,
                'patient_gender': patient_gender,
                'record_data': form_data,
                'confidence_score': confidence_score,
                'audio_file_path': audio_path,
                'transcript': transcript,
                'created_at': datetime.now().isoformat()
            }
            
            # Insert main record
            result = self.supabase.table('asha_records').insert(main_record).execute()
            
            if result.data:
                print(f"✅ Main record saved with ID: {record_id}")
                
                # Save form-specific data
                self._save_form_specific_data(record_id, form_type, form_data)
                
                return record_id
            else:
                print(f"❌ Failed to save main record: {result}")
                return None
                
        except Exception as e:
            print(f"❌ Database error: {e}")
            return None
    
    def _save_form_specific_data(self, record_id: str, form_type: str, form_data: dict):
        """Save form-specific data to appropriate tables"""
        try:
            if form_type == "Patient Visit Record":
                self._save_patient_visit(record_id, form_data)
            elif form_type == "ANC Visit Record":
                self._save_anc_visit(record_id, form_data)
            elif form_type == "Child Immunization Record":
                self._save_immunization(record_id, form_data)
            elif form_type == "TB Follow-up Record":
                self._save_tb_followup(record_id, form_data)
            elif form_type == "Village Health Survey":
                self._save_village_survey(record_id, form_data)
            elif form_type == "Medicine Distribution Record":
                self._save_medicine_distribution(record_id, form_data)
                
        except Exception as e:
            print(f"⚠️  Form-specific data save failed: {e}")
    
    def _save_patient_visit(self, record_id: str, data: dict):
        """Save patient visit specific data"""
        visit_data = data.get('visit_details', {})
        treatment_data = data.get('treatment', {})
        
        record = {
            'record_id': record_id,
            'symptoms': visit_data.get('symptoms', []),
            'vital_signs': visit_data.get('vital_signs', ''),
            'diagnosis': visit_data.get('diagnosis', ''),
            'medicines_given': treatment_data.get('medicines_given', []),
            'referral_needed': 'Yes' in str(treatment_data.get('referral_needed', '')),
            'followup_date': treatment_data.get('followup_date', '')
        }
        
        self.supabase.table('patient_visits').insert(record).execute()
        print("✅ Patient visit data saved")
    
    def _save_anc_visit(self, record_id: str, data: dict):
        """Save ANC visit specific data"""
        pregnancy_data = data.get('pregnancy_details', {})
        treatment_data = data.get('treatment', {})
        
        record = {
            'record_id': record_id,
            'pregnancy_week': self._extract_number(pregnancy_data.get('pregnancy_week', '')),
            'weight': pregnancy_data.get('weight', ''),
            'blood_pressure': pregnancy_data.get('blood_pressure', ''),
            'hemoglobin': pregnancy_data.get('hemoglobin', ''),
            'complications': pregnancy_data.get('complications', []),
            'supplements_given': treatment_data.get('supplements_given', []),
            'next_visit_date': treatment_data.get('next_visit_date', '')
        }
        
        self.supabase.table('anc_visits').insert(record).execute()
        print("✅ ANC visit data saved")
    
    def _save_immunization(self, record_id: str, data: dict):
        """Save immunization specific data"""
        child_data = data.get('child_details', {})
        vaccination_data = data.get('vaccination_details', {})
        
        record = {
            'record_id': record_id,
            'child_age_months': child_data.get('age_months'),
            'vaccines_given': vaccination_data.get('vaccines_given_today', []),
            'vaccines_due': vaccination_data.get('vaccines_due', []),
            'side_effects': vaccination_data.get('side_effects_reported', []),
            'next_vaccine_date': vaccination_data.get('next_vaccination_date', '')
        }
        
        self.supabase.table('immunizations').insert(record).execute()
        print("✅ Immunization data saved")
    
    def _save_tb_followup(self, record_id: str, data: dict):
        """Save TB follow-up specific data"""
        treatment_data = data.get('treatment_details', {})
        followup_data = data.get('follow_up', {})
        
        record = {
            'record_id': record_id,
            'treatment_month': treatment_data.get('treatment_month'),
            'dots_compliance': treatment_data.get('dots_compliance', ''),
            'symptoms_improvement': treatment_data.get('symptoms_improvement', ''),
            'side_effects': treatment_data.get('side_effects', []),
            'current_weight': treatment_data.get('current_weight', ''),
            'next_visit_date': followup_data.get('next_visit_date', '')
        }
        
        self.supabase.table('tb_followups').insert(record).execute()
        print("✅ TB follow-up data saved")
    
    def _save_village_survey(self, record_id: str, data: dict):
        """Save village survey specific data"""
        survey_data = data.get('survey_details', {})
        health_data = data.get('health_findings', {})
        env_data = data.get('environmental_health', {})
        
        record = {
            'record_id': record_id,
            'households_visited': survey_data.get('households_visited'),
            'population_surveyed': survey_data.get('population_surveyed'),
            'pregnant_women_identified': health_data.get('pregnant_women_identified'),
            'children_needing_vaccination': health_data.get('children_needing_vaccination'),
            'common_health_issues': health_data.get('common_health_issues', []),
            'sanitation_issues': env_data.get('sanitation_issues', []),
            'follow_up_required': data.get('follow_up_required', '')
        }
        
        self.supabase.table('village_surveys').insert(record).execute()
        print("✅ Village survey data saved")
    
    def _save_medicine_distribution(self, record_id: str, data: dict):
        """Save medicine distribution specific data"""
        distribution_data = data.get('distribution_details', {})
        stock_data = data.get('stock_status', {})
        
        record = {
            'record_id': record_id,
            'medicines_distributed': distribution_data.get('medicines_distributed', []),
            'total_beneficiaries': distribution_data.get('total_beneficiaries'),
            'remaining_stock': stock_data.get('remaining_stock', {}),
            'additional_stock_needed': stock_data.get('additional_stock_needed', '')
        }
        
        self.supabase.table('medicine_distributions').insert(record).execute()
        print("✅ Medicine distribution data saved")
    
    def delete_record(self, record_id: str) -> bool:
        """Delete a record and its form-specific rows. Returns False if it didn't exist."""
        existing = self.supabase.table('asha_records').select('id').eq('id', record_id).execute()
        if not existing.data:
            return False

        # Child tables reference asha_records without ON DELETE CASCADE, so clear them first
        for table in ('patient_visits', 'anc_visits', 'immunizations', 'tb_followups',
                      'village_surveys', 'medicine_distributions'):
            self.supabase.table(table).delete().eq('record_id', record_id).execute()

        self.supabase.table('asha_records').delete().eq('id', record_id).execute()
        return True

    def get_records_by_date(self, date_from: str = None, date_to: str = None):
        """Retrieve records by date range"""
        query = self.supabase.table('asha_records').select('*')
        
        if date_from:
            query = query.gte('created_at', date_from)
        if date_to:
            query = query.lte('created_at', date_to)
            
        result = query.execute()
        return result.data
    
    def get_records_by_form_type(self, form_type: str):
        """Retrieve records by form type"""
        result = self.supabase.table('asha_records').select('*').eq('form_type', form_type).execute()
        return result.data
    
    def get_patient_history(self, patient_name: str):
        """Get all records for a specific patient"""
        result = self.supabase.table('asha_records').select('*').ilike('patient_name', f'%{patient_name}%').execute()
        return result.data
    
    def get_statistics(self):
        """Get basic statistics"""
        try:
            # Total records
            total_records = len(self.supabase.table('asha_records').select('id').execute().data)
            
            # Records by form type
            form_types = {}
            all_records = self.supabase.table('asha_records').select('form_type').execute().data
            for record in all_records:
                form_type = record['form_type']
                form_types[form_type] = form_types.get(form_type, 0) + 1
            
            return {
                'total_records': total_records,
                'records_by_form_type': form_types,
                'last_updated': datetime.now().isoformat()
            }
            
        except Exception as e:
            print(f"❌ Statistics error: {e}")
            return None
    
    # Helper methods
    def _extract_patient_name(self, data: dict) -> str:
        """Extract patient name from form data"""
        patient_details = data.get('patient_details', {})
        child_details = data.get('child_details', {})
        return patient_details.get('name') or child_details.get('name') or 'Unknown'
    
    def _extract_patient_age(self, data: dict) -> int:
        """Extract patient age from form data"""
        patient_details = data.get('patient_details', {})
        child_details = data.get('child_details', {})
        
        age = patient_details.get('age') or child_details.get('age_years')
        return self._extract_number(age)
    
    def _extract_patient_gender(self, data: dict) -> str:
        """Extract patient gender from form data"""
        patient_details = data.get('patient_details', {})
        return patient_details.get('gender', 'Unknown')
    
    def _extract_confidence_score(self, data: dict) -> float:
        """Extract confidence score from form data"""
        visit_details = data.get('visit_details', {})
        return visit_details.get('confidence_score', 0.0)
    
    def _extract_number(self, value) -> int:
        """Extract number from string or return None"""
        if isinstance(value, (int, float)):
            return int(value)
        if isinstance(value, str):
            import re
            match = re.search(r'\d+', value)
            return int(match.group()) if match else None
        return None

# Configuration helper
def load_supabase_config():
    """Load Supabase configuration from .env / environment, or supabase_config.json"""
    try:
        import config  # loads .env
    except ImportError:
        pass
    # Try environment variables first
    supabase_url = os.getenv('SUPABASE_URL')
    supabase_key = os.getenv('SUPABASE_ANON_KEY')
    
    if not supabase_url or not supabase_key:
        # Try loading from config file
        try:
            with open('supabase_config.json', 'r') as f:
                config = json.load(f)
                supabase_url = config.get('url')
                supabase_key = config.get('anon_key')
        except FileNotFoundError:
            print("❌ Supabase configuration not found!")
            print("Please set environment variables or create supabase_config.json")
            return None, None
    
    return supabase_url, supabase_key