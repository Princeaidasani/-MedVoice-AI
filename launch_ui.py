#!/usr/bin/env python3
"""
ASHA Digital Assistant - Launcher
Automatically installs dependencies and launches the web UI
"""

import subprocess
import sys
import os

def install_requirements():
    """Install required packages"""
    print("🔧 Installing UI requirements...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "ui_requirements.txt"])
        print("✅ Dependencies installed successfully!")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Error installing dependencies: {e}")
        return False

def launch_streamlit():
    """Launch the Streamlit app"""
    print("🚀 Launching ASHA Digital Assistant UI...")
    try:
        subprocess.run([
            sys.executable, "-m", "streamlit", "run", "asha_ui.py",
            "--server.port", "8501",
            "--server.address", "localhost",
            "--browser.gatherUsageStats", "false"
        ])
    except KeyboardInterrupt:
        print("\n👋 ASHA Digital Assistant stopped.")
    except Exception as e:
        print(f"❌ Error launching app: {e}")

def main():
    """Main launcher function"""
    print("🏥 ASHA Digital Assistant Launcher")
    print("=" * 50)
    
    # Check if in correct directory
    if not os.path.exists("asha_ui.py"):
        print("❌ Error: asha_ui.py not found!")
        print("Please run this script from the hackathon directory.")
        return
    
    # Install dependencies if needed
    if not os.path.exists("ui_requirements.txt"):
        print("❌ Error: ui_requirements.txt not found!")
        return
    
    # Install requirements
    if install_requirements():
        print("\n" + "=" * 50)
        print("🎉 Starting ASHA Digital Assistant...")
        print("📱 The app will open in your web browser")
        print("🌐 URL: http://localhost:8501")
        print("⏹️  Press Ctrl+C to stop the server")
        print("=" * 50 + "\n")
        
        # Launch app
        launch_streamlit()
    else:
        print("❌ Failed to install dependencies. Please install manually:")
        print("pip install -r ui_requirements.txt")

if __name__ == "__main__":
    main()