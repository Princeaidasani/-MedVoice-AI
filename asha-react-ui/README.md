# ASHA Worker Digital Interface

A modern, user-friendly web interface for ASHA (Accredited Social Health Activist) workers to digitize medical records through voice input. This React-based application transforms spoken medical information into structured digital forms.

## 🌟 Features

- **Voice-to-Form Conversion**: Record medical information and convert it to structured digital forms
- **Multiple Medical Form Types**: Support for 6 different medical forms (Maternal Health, Child Health, Family Planning, etc.)
- **Bilingual Support**: Full Hindi and English language support
- **Mobile-First Design**: Responsive interface optimized for smartphones and tablets
- **Offline Capability**: Works with mock data when backend is unavailable
- **Audio Playback**: Review recorded audio before processing
- **Search & Filter**: Easy record management and retrieval
- **Beautiful UI**: Modern design with smooth animations and accessibility features

## 📱 Screenshots

The interface includes:
- Dashboard with statistics and quick actions
- Voice recorder with real-time feedback
- Form selector for different medical types
- Record viewer with detailed information display
- Search and filter capabilities
- Comprehensive help section

## 🚀 Quick Start

### For Windows Users:

1. **Double-click `setup.bat`** to install dependencies
2. **Double-click `start-asha.bat`** to launch the interface
3. **Open your browser** to http://localhost:3000

### For Linux/Mac Users:

1. **Run setup**: `./setup.sh`
2. **Start interface**: `./start-asha.sh`
3. **Open your browser** to http://localhost:3000

## 📋 Prerequisites

- **Node.js** (version 14 or higher) - Download from [nodejs.org](https://nodejs.org/)
- **Modern web browser** (Chrome, Firefox, Safari, Edge)
- **Microphone access** for voice recording
- **Internet connection** for initial setup

## 🔧 Manual Installation

If the automatic scripts don't work:

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

## 🎯 How to Use

### 1. Recording Medical Information
- Click the **microphone button** to start recording
- Speak clearly in Hindi or English
- Select the appropriate **medical form type**
- Click **Process Audio** to convert to digital form

### 2. Managing Records
- View all records in the **Records** section
- Use **search and filters** to find specific records
- **Download** records as needed
- Review **confidence scores** for accuracy

### 3. Language Support
- Switch between **Hindi**, **English**, or **Bilingual** mode
- Interface adapts automatically
- Voice recognition supports both languages

## 🏥 Supported Medical Forms

1. **Maternal Health Checkup** - Pregnancy monitoring and care
2. **Child Health Checkup** - Pediatric health assessments
3. **Family Planning Consultation** - Contraception and planning guidance
4. **Immunization Record** - Vaccination tracking
5. **General Health Consultation** - Basic health checkups
6. **Nutrition Assessment** - Dietary and nutritional evaluation

## 🔌 Backend Integration

This React interface connects to a Python backend for audio processing. 

### Python Backend Setup:
1. Ensure `process_audio_llama.py` is in the parent directory
2. Install Python dependencies: `pip install -r requirements.txt`
3. Start the backend server (port 5000)
4. The React app will automatically connect

### Mock Data Mode:
If the backend is unavailable, the interface uses mock data for demonstration purposes.

## 🎨 Customization

### Styling
- Edit CSS files in `src/components/` for visual changes
- Modify colors and themes in component CSS files
- Responsive breakpoints defined for mobile/tablet/desktop

### Language Content
- Update translations in `src/contexts/LanguageProvider.js`
- Add new languages by extending the translations object
- Form labels and content can be customized per language

### Medical Forms
- Add new form types in `src/components/FormSelector.js`
- Update API endpoints in `src/services/apiService.js`
- Customize form fields and validation rules

## 🛠 Development

### Project Structure
```
asha-react-ui/
├── public/             # Static assets
├── src/
│   ├── components/     # React components
│   ├── contexts/       # Context providers
│   └── services/       # API and utility services
├── package.json        # Dependencies and scripts
└── README.md          # This file
```

### Available Scripts
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

### Adding Features
1. Create new components in `src/components/`
2. Add routes in `src/App.js`
3. Update navigation in `src/components/Navigation.js`
4. Add API calls in `src/services/apiService.js`

## 🔒 Security & Privacy

- **Local Processing**: Audio is processed locally when possible
- **No Data Storage**: Audio files are not permanently stored
- **Secure Transmission**: API calls use secure protocols
- **Privacy First**: User data is handled according to healthcare privacy standards

## 📱 Mobile Compatibility

- **Touch-Friendly**: Large buttons and touch targets
- **Responsive Design**: Adapts to all screen sizes
- **Offline Ready**: Core functions work without internet
- **Battery Optimized**: Efficient audio processing

## 🆘 Troubleshooting

### Common Issues:

**Interface won't start:**
- Check Node.js installation: `node --version`
- Run setup script again
- Delete `node_modules` and run `npm install`

**Microphone not working:**
- Allow microphone permission in browser
- Check system microphone settings
- Try refreshing the page

**Backend connection failed:**
- Ensure Python backend is running on port 5000
- Check firewall settings
- Use mock data mode for testing

**Slow performance:**
- Close other browser tabs
- Clear browser cache
- Restart the development server

### Getting Help:

1. **Check the Help section** in the app
2. **Review console logs** for error messages
3. **Restart the application** with setup scripts
4. **Contact support** through the app's Help section

## 📞 Support

For technical support or questions:
- **Phone**: +91-XXX-XXX-XXXX
- **Email**: support@asha-digital.gov.in
- **Help Center**: Available in the app's Help section

## 🤝 Contributing

This application is designed for ASHA workers and healthcare digitization initiatives. Contributions should focus on:
- Improving accessibility
- Adding language support
- Enhancing medical form types
- Optimizing performance

## 📄 License

This project is developed for public health initiatives and ASHA worker support programs.

## 🙏 Acknowledgments

- **ASHA Workers** - For their invaluable healthcare services
- **React Community** - For the excellent development framework
- **Healthcare Digitization Initiative** - For supporting modern healthcare tools

---

## 🚀 Next Steps

After setup, you can:
1. **Test voice recording** with sample medical information
2. **Explore different form types** to understand capabilities
3. **Configure backend integration** for production use
4. **Customize language content** for your region
5. **Deploy to production** server for real-world use

**Happy digitizing! 🏥✨**