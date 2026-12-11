-- ASHA Worker System Database Tables
-- Run this SQL in your Supabase SQL Editor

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

-- Insert a sample ASHA worker for testing
INSERT INTO asha_workers (name, phone, village, district, state) 
VALUES ('Default ASHA Worker', '9999999999', 'Sample Village', 'Sample District', 'Sample State')
ON CONFLICT DO NOTHING;