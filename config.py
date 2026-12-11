"""
Central configuration for MedVoice AI (ASHA Digital Assistant).

All machine-specific paths and secrets are read from environment variables,
which can be set in a `.env` file in the project root (see `.env.example`).
"""

import os
import shutil

try:
    from dotenv import load_dotenv

    load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))
except ImportError:
    # python-dotenv not installed: fall back to plain environment variables
    pass


def _env(name, default=""):
    value = os.getenv(name, default)
    return value.strip() if isinstance(value, str) else value


# --- Speech-to-text (whisper.cpp) ---
WHISPER_EXE = _env("WHISPER_EXE")
WHISPER_MODEL = _env("WHISPER_MODEL")

# --- LLM (llama.cpp) ---
LLAMA_CLI = _env("LLAMA_CLI")
LLAMA_MODEL = _env("LLAMA_MODEL")

# --- ffmpeg (used to convert browser recordings to WAV) ---
FFMPEG_PATH = _env("FFMPEG_PATH") or shutil.which("ffmpeg") or ""

# --- Supabase ---
SUPABASE_URL = _env("SUPABASE_URL")
SUPABASE_ANON_KEY = _env("SUPABASE_ANON_KEY")

# --- API server ---
API_HOST = _env("API_HOST", "127.0.0.1")
API_PORT = int(_env("API_PORT", "5000"))
API_DEBUG = _env("API_DEBUG", "false").lower() in ("1", "true", "yes")


def missing_paths(*names):
    """Return the names of config values that are unset or point to missing files."""
    missing = []
    for name in names:
        value = globals().get(name, "")
        if not value or not os.path.exists(value):
            missing.append(name)
    return missing
