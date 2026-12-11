#!/usr/bin/env python3
"""
Setup script for Supabase integration with ASHA Worker System
This script installs required packages and sets up the database connection
"""

import subprocess
import sys
import json
import os

def install_supabase():
    """Install Supabase Python client"""
    print("📦 Installing Supabase Python client...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "supabase"])
        print("✅ Supabase client installed successfully!")
        return True
    except subprocess.CalledProcessError:
        print("❌ Failed to install Supabase client")
        return False

def create_config_file():
    """Create Supabase configuration file"""
    print("\n🔧 Setting up Supabase configuration...")
    
    config_file = "supabase_config.json"
    
    if os.path.exists(config_file):
        print(f"⚠️  {config_file} already exists")
        overwrite = input("Do you want to overwrite it? (y/n): ").lower()
        if overwrite != 'y':
            print("Configuration setup skipped.")
            return False
    
    print("\nPlease provide your Supabase project details:")
    print("(You can find these in your Supabase project dashboard)")
    
    url = input("Enter your Supabase URL: ").strip()
    anon_key = input("Enter your Supabase Anon Key: ").strip()
    
    if not url or not anon_key:
        print("❌ URL and Anon Key are required!")
        return False
    
    config = {
        "url": url,
        "anon_key": anon_key
    }
    
    try:
        with open(config_file, 'w') as f:
            json.dump(config, f, indent=2)
        print(f"✅ Configuration saved to {config_file}")
        return True
    except Exception as e:
        print(f"❌ Failed to save configuration: {e}")
        return False

def test_connection():
    """Test Supabase connection"""
    print("\n🔗 Testing Supabase connection...")
    
    try:
        from supabase_integration import load_supabase_config, ASHADatabase
        
        url, key = load_supabase_config()
        if not url or not key:
            print("❌ Configuration not found")
            return False
        
        db = ASHADatabase(url, key)
        
        # Test basic connection
        result = db.supabase.table('asha_records').select('count').execute()
        print("✅ Supabase connection successful!")
        return True
        
    except Exception as e:
        print(f"❌ Connection test failed: {e}")
        print("Please check your Supabase URL and key")
        return False

def create_database_tables():
    """Provide SQL for creating database tables"""
    print("\n📋 Database Table Setup")
    print("=" * 50)
    
    print("Please run the following SQL in your Supabase SQL Editor:")
    print("(Go to your Supabase dashboard > SQL Editor > New Query)")
    
    sql_file = "supabase_tables.sql"
    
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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_asha_records_form_type ON asha_records(form_type);
CREATE INDEX IF NOT EXISTS idx_asha_records_created_at ON asha_records(created_at);
CREATE INDEX IF NOT EXISTS idx_asha_records_patient_name ON asha_records(patient_name);
"""
    
    try:
        with open(sql_file, 'w') as f:
            f.write(tables_sql)
        print(f"✅ SQL saved to {sql_file}")
        print(f"\n📝 Copy the contents of {sql_file} and run in Supabase SQL Editor")
    except Exception as e:
        print(f"❌ Failed to save SQL file: {e}")

def main():
    """Main setup function"""
    print("🏥 ASHA Worker System - Supabase Setup")
    print("=" * 50)
    
    # Step 1: Install Supabase
    if not install_supabase():
        print("❌ Setup failed at package installation")
        return
    
    # Step 2: Create configuration
    if not create_config_file():
        print("❌ Setup failed at configuration")
        return
    
    # Step 3: Test connection
    if not test_connection():
        print("❌ Setup failed at connection test")
        return
    
    # Step 4: Provide database setup instructions
    create_database_tables()
    
    print("\n🎉 Supabase setup completed!")
    print("\nNext steps:")
    print("1. Run the SQL in your Supabase dashboard")
    print("2. Test the integration with: python test_supabase.py")
    print("3. Your ASHA system will now save records to Supabase!")

if __name__ == "__main__":
    main()