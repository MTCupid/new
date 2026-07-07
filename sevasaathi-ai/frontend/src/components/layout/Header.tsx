import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, Globe, Sun, Moon, Accessibility, User, Settings, LogOut, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  theme: string;
  setTheme: (t: string) => void;
  contrast: boolean;
  setContrast: (c: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({ theme, setTheme, contrast, setContrast }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [langOpen, setLangOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; preferred_language: string } | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('ss_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('sevasaathi_lang', lng);
    
    // Save in user profile as well
    if (user) {
      const updated = { ...user, preferred_language: lng };
      setUser(updated);
      localStorage.setItem('ss_user', JSON.stringify(updated));
    }
    setLangOpen(false);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  };

  const toggleContrast = () => {
    setContrast(!contrast);
  };

  const mockNotifications = [
    { id: 1, text: "Complaint #comp_1001 status updated to: In Progress", time: "1 hour ago" },
    { id: 2, text: "New Welfare Scheme: Atal Pension Yojana matched your profile", time: "1 day ago" }
  ];

  return (
    <header className="header" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: '70px',
      padding: '0 24px',
      backgroundColor: 'var(--color-surface)',
      borderBottom: '1px solid var(--color-border)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      width: '100%'
    }}>
      {/* Brand Logo & Name */}
      <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => navigate('/')}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FFF',
          fontWeight: 'bold',
          fontSize: '18px',
          border: '2px solid var(--color-accent)'
        }}>
          SS
        </div>
        <div>
          <h1 style={{ fontSize: '18px', color: 'var(--color-text-primary)', margin: 0 }}>{t('app_name')}</h1>
          <p style={{ fontSize: '11px', color: 'var(--color-text-secondary)', margin: 0, fontWeight: 500 }}>{t('tagline')}</p>
        </div>
      </div>

      {/* Control Buttons & Dropdowns */}
      <div className="controls" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        
        {/* Contrast Toggle */}
        <button 
          onClick={toggleContrast}
          title="Toggle High Contrast Mode"
          style={{
            background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', padding: '6px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
          className="header-icon-btn"
        >
          <Accessibility size={20} style={{ color: contrast ? 'var(--color-accent)' : 'inherit' }} />
        </button>

        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          title="Toggle Dark/Light Mode"
          style={{
            background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', padding: '6px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
          className="header-icon-btn"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Language Toggler */}
        <div style={{ position: 'relative' }}>
          <button 
            onClick={() => { setLangOpen(!langOpen); setProfileOpen(false); setNotifOpen(false); }}
            style={{
              background: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 10px', borderRadius: '20px', border: '1px solid var(--color-border)'
            }}
          >
            <Globe size={16} />
            <span style={{ fontSize: '13px', fontWeight: 600 }}>
              {i18n.language === 'hi' ? 'हिंदी' : i18n.language === 'ta' ? 'தமிழ்' : 'English'}
            </span>
          </button>

          {langOpen && (
            <div style={{
              position: 'absolute', top: '45px', right: 0, backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', boxShadow: 'var(--shadow-lg)', width: '120px', zIndex: 10, padding: '6px'
            }}>
              {['en', 'hi', 'ta'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => changeLanguage(lang)}
                  style={{
                    width: '100%', padding: '8px 12px', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left', borderRadius: '6px', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-primary)', fontWeight: i18n.language === lang ? 'bold' : 'normal'
                  }}
                  className="dropdown-item"
                >
                  {lang === 'en' ? 'English' : lang === 'hi' ? 'हिंदी' : 'தமிழ்'}
                  {i18n.language === lang && <Check size={14} style={{ color: 'var(--color-success)' }} />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button 
            onClick={() => { setNotifOpen(!notifOpen); setLangOpen(false); setProfileOpen(false); }}
            style={{
              background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', padding: '6px', borderRadius: '50%', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
          >
            <Bell size={20} />
            <span style={{
              position: 'absolute', top: '2px', right: '2px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-accent)'
            }}></span>
          </button>

          {notifOpen && (
            <div style={{
              position: 'absolute', top: '45px', right: 0, backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', boxShadow: 'var(--shadow-lg)', width: '280px', zIndex: 10, padding: '12px'
            }}>
              <h4 style={{ fontSize: '14px', marginBottom: '8px', borderBottom: '1px solid var(--color-border)', paddingBottom: '6px' }}>Notifications</h4>
              {mockNotifications.map(n => (
                <div key={n.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--color-bg)' }}>
                  <p style={{ fontSize: '12px', color: 'var(--color-text-primary)', margin: 0 }}>{n.text}</p>
                  <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>{n.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div style={{ position: 'relative' }}>
          <button 
            onClick={() => { setProfileOpen(!profileOpen); setLangOpen(false); setNotifOpen(false); }}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--color-primary-light)', color: '#FFF', fontWeight: 'bold'
            }}
          >
            {user ? user.name.charAt(0) : 'U'}
          </button>

          {profileOpen && (
            <div style={{
              position: 'absolute', top: '45px', right: 0, backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', boxShadow: 'var(--shadow-lg)', width: '160px', zIndex: 10, padding: '8px'
            }}>
              <button
                onClick={() => { navigate('/profile'); setProfileOpen(false); }}
                style={{
                  width: '100%', padding: '10px 12px', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left', borderRadius: '8px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-primary)'
                }}
                className="dropdown-item"
              >
                <User size={16} />
                Profile
              </button>
              <button
                onClick={() => { navigate('/settings'); setProfileOpen(false); }}
                style={{
                  width: '100%', padding: '10px 12px', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left', borderRadius: '8px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-primary)'
                }}
                className="dropdown-item"
              >
                <Settings size={16} />
                Settings
              </button>
              <div style={{ borderTop: '1px solid var(--color-border)', margin: '4px 0' }}></div>
              <button
                onClick={() => { navigate('/login'); setProfileOpen(false); }}
                style={{
                  width: '100%', padding: '10px 12px', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left', borderRadius: '8px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-error)'
                }}
                className="dropdown-item"
              >
                <LogOut size={16} />
                Log Out
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
export default Header;
