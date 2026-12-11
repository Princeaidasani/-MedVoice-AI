@echo off
REM Replaces the contents of github.com/Princeaidasani/-MedVoice-AI with this folder.
REM Run this from inside the unzipped medvoice folder.
git init
git add .
git commit -m "MedVoice AI: voice-based healthcare platform for ASHA workers"
git branch -M main
git remote remove origin 2>nul
git remote add origin https://github.com/Princeaidasani/-MedVoice-AI.git
git push -u origin main --force
pause
