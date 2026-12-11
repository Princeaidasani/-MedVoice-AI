# MedVoice AI — Voice-Based Healthcare Platform for ASHA Workers

ASHA (Accredited Social Health Activist) workers in rural India spend hours on paperwork. **MedVoice AI** lets them speak a visit report in **Hindi or English**, and turns that speech into a structured medical record. The record can be saved, searched and exported as a PDF.

## Features

- 🎙️ **Voice to form:** record in the browser. whisper.cpp transcribes the speech, and medical NLP extracts the patient's name, age, symptoms, vitals and medicines.
- 📋 **6 ASHA report types:** patient visit, ANC (antenatal care) visit, child immunization, TB follow-up, village health survey and medicine distribution.
- 🇮🇳 **Bilingual:** Hindi (Devanagari) and English, including Hindi number words for vitals.
- 🚨 **Emergency mode**, a **visit scheduler**, a records viewer and a statistics dashboard.
- 📄 **PDF export** of filled forms.
- ☁️ **Supabase (PostgreSQL)** storage. Demo data is used when no database is configured.

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router, Recharts, Framer Motion, jsPDF |
| Backend | Python, Flask, Flask-CORS |
| Speech-to-text | [whisper.cpp](https://github.com/ggerganov/whisper.cpp) (`ggml-small` model) |
| LLM extraction | [llama.cpp](https://github.com/ggerganov/llama.cpp) (LLaMA-2-7B-Chat, Q4_K_M) + rule-based medical NLP |
| Database | Supabase |
| Audio | ffmpeg (browser WebM to WAV) |

## Project structure

```
├── asha-react-ui/            # React frontend
│   └── src/
│       ├── components/       # Dashboard, VoiceRecorder, AutoFormFiller, EmergencyMode, ...
│       ├── services/         # apiService.js - talks to the Flask API
│       └── utils/            # PDF generator, portal integration
├── asha_api_server.py        # Flask REST API used by the React app
├── process_audio_llama.py    # Speech -> transcript -> structured form (also runs as a CLI)
├── supabase_integration.py   # Database layer
├── supabase_tables.sql       # Table schema - run in the Supabase SQL editor
├── asha_ui.py / launch_ui.py # Optional Streamlit UI
├── config.py                 # Reads all paths and keys from .env
└── .env.example              # Template for your local settings
```

## Setup

### 1. Prerequisites

- Python 3.9+ and Node.js 18+
- **whisper.cpp** built locally, plus the `ggml-small.bin` model
- **llama.cpp** + `llama-2-7b-chat.Q4_K_M.gguf` (only needed for the CLI and Streamlit UI)
- **ffmpeg** on your PATH
- A free **Supabase** project (optional; without one, the app shows demo records)

### 2. Configure

```bash
cp .env.example .env
```

Fill in the paths to whisper.cpp, llama.cpp and the models, plus your Supabase URL and anon key. `.env` is git-ignored.

To set up the database, run `supabase_tables.sql` in the Supabase SQL editor. **Turn on Row Level Security** for these tables, because they hold patient data. See `SUPABASE_SETUP_GUIDE.md`.

### 3. Run the backend

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python asha_api_server.py       # http://localhost:5000
```

### 4. Run the frontend

```bash
cd asha-react-ui
npm install
npm start                       # http://localhost:3000
```

If the API runs somewhere other than `http://localhost:5000`, set `REACT_APP_API_URL` in `asha-react-ui/.env`.

## API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/process-audio` | Upload audio (+ `form_type`, `language`) → transcript and extracted form |
| GET | `/api/records` | List saved records |
| POST | `/api/records` | Save a record |
| DELETE | `/api/records/<id>` | Delete a record |
| GET | `/api/statistics` | Usage statistics (currently sample data) |
| GET | `/api/health` | Health check |

## Testing

```bash
python test_all_forms.py        # extraction for all 6 form types
python test_medical_examples.py
python test_supabase.py         # needs Supabase configured
python audio_test.py            # needs whisper.cpp configured
```

## Author

**Prince Aidasani** — [github.com/Princeaidasani](https://github.com/Princeaidasani)

Built as a hackathon project.
