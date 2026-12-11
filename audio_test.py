#!/usr/bin/env python3
"""
Audio Recording Test Script for ASHA System
This script helps diagnose audio recording issues
"""

import sounddevice as sd
import wavio
import numpy as np
import os

def test_microphone():
    """Test microphone and recording functionality"""
    print("🎤 AUDIO RECORDING TEST")
    print("=" * 40)
    
    try:
        # List available audio devices
        print("\n📱 Available Audio Devices:")
        devices = sd.query_devices()
        for i, device in enumerate(devices):
            if device['max_input_channels'] > 0:
                print(f"  {i}: {device['name']} (Input: {device['max_input_channels']} channels)")
        
        # Get default device info
        default_device = sd.query_devices(kind='input')
        print(f"\n🎯 Default Input Device: {default_device['name']}")
        print(f"   Sample Rate: {default_device['default_samplerate']} Hz")
        print(f"   Max Channels: {default_device['max_input_channels']}")
        
        # Test recording levels
        print("\n🔊 Testing microphone levels...")
        print("   Speak now for 3 seconds...")
        
        fs = 16000
        duration = 3
        recording = sd.rec(int(duration * fs), samplerate=fs, channels=1, dtype='float64')
        sd.wait()
        
        # Analyze recording
        max_level = np.max(np.abs(recording))
        rms_level = np.sqrt(np.mean(recording**2))
        
        print(f"\n📊 Recording Analysis:")
        print(f"   Max Level: {max_level:.4f}")
        print(f"   RMS Level: {rms_level:.4f}")
        
        if max_level < 0.001:
            print("❌ VERY LOW AUDIO - Check microphone connection")
        elif max_level < 0.01:
            print("⚠️  LOW AUDIO - Speak louder or adjust microphone")
        elif max_level < 0.1:
            print("✅ GOOD AUDIO LEVEL")
        else:
            print("⚠️  VERY LOUD - May cause distortion")
        
        # Save test file
        test_file = "audio_test.wav"
        wavio.write(test_file, recording, fs, sampwidth=2)
        print(f"\n💾 Test audio saved as: {test_file}")
        
        # File size check
        file_size = os.path.getsize(test_file)
        print(f"   File size: {file_size} bytes")
        
        if file_size < 1000:
            print("❌ File too small - Recording failed")
        else:
            print("✅ File size looks good")
            
        # Test with Whisper
        print("\n🧠 Testing with Whisper...")
        test_whisper_transcription(test_file)
        
    except Exception as e:
        print(f"❌ Error during audio test: {e}")
        import traceback
        traceback.print_exc()

def test_whisper_transcription(audio_file):
    """Test Whisper transcription"""
    import subprocess
    
    try:
        import config
        whisper_exe = config.WHISPER_EXE
        model_path = config.WHISPER_MODEL
        
        # Check if files exist
        if not os.path.exists(whisper_exe):
            print(f"❌ Whisper executable not found: {whisper_exe}")
            return
            
        if not os.path.exists(model_path):
            print(f"❌ Whisper model not found: {model_path}")
            return
        
        # Run Whisper
        cmd = [whisper_exe, "-m", model_path, "-f", audio_file]
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            transcript = result.stdout.strip()
            print(f"✅ Whisper Result: '{transcript}'")
            
            if not transcript or transcript.lower() in ['', '[ inaudible', '[inaudible]']:
                print("❌ Empty or inaudible transcription")
                print("💡 Try speaking louder and clearer")
            else:
                print("✅ Transcription successful!")
        else:
            print(f"❌ Whisper error: {result.stderr}")
            
    except Exception as e:
        print(f"❌ Whisper test failed: {e}")

def main():
    """Main test function"""
    print("Starting audio system diagnostics...\n")
    test_microphone()
    
    print("\n" + "=" * 40)
    print("🔧 TROUBLESHOOTING TIPS:")
    print("1. Check microphone is connected and working")
    print("2. Adjust microphone volume in Windows settings")
    print("3. Speak clearly and loudly during recording")
    print("4. Reduce background noise")
    print("5. Try different microphone if available")

if __name__ == "__main__":
    main()