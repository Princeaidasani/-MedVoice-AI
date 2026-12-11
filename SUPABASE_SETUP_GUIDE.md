# 🏥 ASHA Worker System - Supabase Database Integration

## 🚀 Quick Setup Guide

### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Sign up/Login to your account
3. Click "New Project"
4. Choose organization and enter project details
5. Wait for project to be created (2-3 minutes)

### Step 2: Get Project Credentials
1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **Anon public key** (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

### Step 3: Install and Configure
```bash
# Run the setup script
python setup_supabase.py
```

Follow the prompts and enter:
- Your Supabase URL
- Your Supabase Anon Key

### Step 4: Create Database Tables
1. Go to your Supabase dashboard
2. Click **SQL Editor** → **New Query**
3. Copy contents from `supabase_tables.sql` (created by setup script)
4. Paste and click **Run**

### Step 5: Test Integration
```bash
# Test the database connection
python test_supabase.py
```

### Step 6: Use ASHA System with Database
```bash
# Run your ASHA system - now saves to both local files AND Supabase!
python process_audio_llama.py
```

## 📊 What Data is Stored

### Main Tables:
- **asha_records** - All medical records with patient info
- **patient_visits** - Patient consultation details
- **anc_visits** - Pregnancy care records
- **immunizations** - Child vaccination records
- **tb_followups** - TB treatment monitoring
- **village_surveys** - Community health surveys
- **medicine_distributions** - Drug distribution logs

### Data Benefits:
✅ **Cloud Storage** - Access from anywhere  
✅ **Data Backup** - Never lose records  
✅ **Search & Filter** - Find records by date, patient, type  
✅ **Analytics** - Health statistics and reporting  
✅ **Multi-device** - Sync across devices  
✅ **Secure** - Database-level security  

## 🔍 Viewing Your Data

### Supabase Dashboard:
1. Go to **Table Editor** in your Supabase dashboard
2. Click on any table (e.g., `asha_records`)
3. View, search, and filter your records
4. Export data as needed

### Programmatic Access:
```python
from supabase_integration import load_supabase_config, ASHADatabase

url, key = load_supabase_config()
db = ASHADatabase(url, key)

# Get recent records
records = db.get_records_by_date('2025-10-01', '2025-10-31')

# Get patient history
history = db.get_patient_history('John Doe')

# Get statistics
stats = db.get_statistics()
```

## 🛠️ Troubleshooting

### Common Issues:

**"Configuration not found"**
- Run `python setup_supabase.py` again
- Check `supabase_config.json` exists

**"Connection failed"**
- Verify your Supabase URL and key
- Check internet connection
- Ensure Supabase project is active

**"Table doesn't exist"**
- Run the SQL commands in Supabase dashboard
- Check table names match exactly

**"Permission denied"**
- Verify your Anon key has correct permissions
- Check Row Level Security (RLS) settings in Supabase

## 📞 Support

If you need help:
1. Check the error messages for specific issues
2. Verify all setup steps completed
3. Test with `python test_supabase.py`
4. Check Supabase dashboard for data

---

**🎉 Your ASHA system now has cloud database integration!**  
Records are automatically saved to both local files and Supabase database for maximum reliability and accessibility.