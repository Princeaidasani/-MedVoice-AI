import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Components
import Header from './components/Header';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import VoiceRecorder from './components/VoiceRecorder';
import RecordsViewer from './components/RecordsViewer';
import Help from './components/Help';
import VisitScheduler from './components/VisitScheduler';
import LanguageProvider from './components/LanguageProvider';

// Styles
import './App.css';

function App() {
  const [language, setLanguage] = useState('english');
  const [currentUser, setCurrentUser] = useState({
    name: 'ASHA Worker',
    location: 'Primary Health Center'
  });

  // Load language preference from localStorage
  useEffect(() => {
    const savedLanguage = localStorage.getItem('asha-language');
    if (savedLanguage) {
      setLanguage(savedLanguage);
    }
  }, []);

  // Save language preference
  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    localStorage.setItem('asha-language', newLanguage);
  };

  return (
    <LanguageProvider language={language}>
      <Router>
        <div className="app">
          <Header 
            language={language}
            onLanguageChange={handleLanguageChange}
            currentUser={currentUser}
          />
          
          <Navigation language={language} />
          
          <main className="main-content">
            <Routes>
              <Route 
                path="/" 
                element={
                  <Dashboard 
                    language={language}
                    currentUser={currentUser}
                  />
                } 
              />
              <Route 
                path="/record" 
                element={
                  <VoiceRecorder 
                    language={language}
                  />
                } 
              />
              <Route 
                path="/records" 
                element={
                  <RecordsViewer 
                    language={language}
                  />
                } 
              />
              <Route 
                path="/scheduler" 
                element={
                  <VisitScheduler 
                    language={language}
                  />
                } 
              />
              <Route 
                path="/help" 
                element={
                  <Help 
                    language={language}
                  />
                } 
              />
            </Routes>
          </main>
          
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </div>
      </Router>
    </LanguageProvider>
  );
}

export default App;