import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './index.css';
import './i18n/config'; // load translation config

import Header from './components/layout/Header';
import SidebarNav from './components/layout/SidebarNav';
import BottomTabNav from './components/layout/BottomTabNav';
import Footer from './components/layout/Footer';

// Pages
import HomePage from './pages/HomePage';
import ChatPage from './pages/ChatPage';
import ServicesPage from './pages/ServicesPage';
import DocumentGuidePage from './pages/DocumentGuidePage';
import ComplaintNewPage from './pages/ComplaintNewPage';
import ComplaintsListPage from './pages/ComplaintsListPage';
import ComplaintDetailPage from './pages/ComplaintDetailPage';
import SchemesPage from './pages/SchemesPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

export const App: React.FC = () => {
  // Theme and accessibility states persisted in LocalStorage
  const [theme, setTheme] = useState(() => localStorage.getItem('ss_theme') || 'light');
  const [contrast, setContrast] = useState(() => localStorage.getItem('ss_contrast') === 'true');
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('ss_font_size') || 'medium');
  const [reduceMotion, setReduceMotion] = useState(() => localStorage.getItem('ss_reduce_motion') === 'true');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Handle window resizing
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update theme and contrast attributes on root elements
  useEffect(() => {
    const root = document.documentElement;
    if (contrast) {
      root.setAttribute('data-theme', 'high-contrast');
    } else {
      root.setAttribute('data-theme', theme);
    }
    localStorage.setItem('ss_theme', theme);
    localStorage.setItem('ss_contrast', contrast.toString());
  }, [theme, contrast]);

  // Update font scale and motion reducer classes on body
  useEffect(() => {
    const body = document.body;
    body.className = ''; // Reset
    body.classList.add(`font-scale-${fontSize}`);
    if (reduceMotion) {
      body.classList.add('reduce-motion');
    }
    localStorage.setItem('ss_font_size', fontSize);
    localStorage.setItem('ss_reduce_motion', reduceMotion.toString());
  }, [fontSize, reduceMotion]);

  return (
    <Router>
      <div className="app-container" style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', minHeight: '100vh' }}>
        
        {/* Left Sidebar on Desktop */}
        {!isMobile && <SidebarNav />}

        {/* Main Content Pane */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          
          {/* Global Header */}
          <Header theme={theme} setTheme={setTheme} contrast={contrast} setContrast={setContrast} />
          
          <main className="main-content" style={{
            marginLeft: isMobile ? 0 : '260px',
            paddingBottom: isMobile ? '90px' : '32px'
          }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:id" element={<ServicesPage />} /> {/* Handled internally by details overlay */}
              <Route path="/services/:id/documents" element={<DocumentGuidePage />} />
              <Route path="/complaints/new" element={<ComplaintNewPage />} />
              <Route path="/complaints" element={<ComplaintsListPage />} />
              <Route path="/complaints/:id" element={<ComplaintDetailPage />} />
              <Route path="/schemes" element={<SchemesPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route 
                path="/settings" 
                element={
                  <SettingsPage 
                    theme={theme} 
                    setTheme={setTheme}
                    contrast={contrast} 
                    setContrast={setContrast}
                    fontSize={fontSize} 
                    setFontSize={setFontSize}
                    reduceMotion={reduceMotion} 
                    setReduceMotion={setReduceMotion}
                  />
                } 
              />
            </Routes>
          </main>

          {/* Footer (Visible only on Desktop for neat spacing) */}
          {!isMobile && <Footer />}
          
        </div>

        {/* Fixed Mobile Nav Bar on Viewports < 768px */}
        {isMobile && <BottomTabNav />}

      </div>
    </Router>
  );
};

export default App;
