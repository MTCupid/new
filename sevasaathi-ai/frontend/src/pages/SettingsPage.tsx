import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2, Download, Check } from 'lucide-react';

interface SettingsPageProps {
  theme: string;
  setTheme: (t: string) => void;
  contrast: boolean;
  setContrast: (c: boolean) => void;
  fontSize: string;
  setFontSize: (fs: string) => void;
  reduceMotion: boolean;
  setReduceMotion: (rm: boolean) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  theme, setTheme, contrast, setContrast, fontSize, setFontSize, reduceMotion, setReduceMotion
}) => {
  const { t, i18n } = useTranslation();
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    localStorage.setItem('sevasaathi_lang', lang);
    showSuccess();
  };

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFontSize(e.target.value);
    showSuccess();
  };

  const showSuccess = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleClearHistory = () => {
    const confirm = window.confirm("Are you sure you want to clear your chat session history? This action cannot be undone.");
    if (confirm) {
      // Clear chat DB in local storage
      localStorage.removeItem('session_123'); // FastAPI chat session fallback key
      alert("Chat history successfully cleared.");
    }
  };

  const handleDownloadData = () => {
    const user = localStorage.getItem('ss_user') || '{}';
    const complaints = localStorage.getItem('ss_complaints') || '[]';
    const bundle = {
      downloaded_at: new Date().toISOString(),
      user: JSON.parse(user),
      complaints: JSON.parse(complaints)
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(bundle, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "sevasaathi_citizen_data.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="settings-page animate-slide-up" style={{ maxWidth: '650px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      <div>
        <h2 style={{ fontSize: '28px' }}>{t('nav_settings')}</h2>
        <p style={{ color: 'var(--color-text-secondary)' }}>Manage accessibility settings, platform preferences, and data privacy.</p>
      </div>

      {saveSuccess && (
        <div style={{
          padding: '12px 16px', backgroundColor: 'rgba(46, 158, 91, 0.1)', color: 'var(--color-success)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600
        }}>
          <Check size={16} /> Platform settings successfully saved!
        </div>
      )}

      {/* Language & Theme Card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h3 style={{ fontSize: '16px', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>Preferences</h3>
        
        <div className="form-group">
          <label className="form-label">{t('language')}</label>
          <select className="form-select" value={i18n.language} onChange={handleLanguageChange}>
            <option value="en">English</option>
            <option value="hi">हिंदी (Hindi)</option>
            <option value="ta">தமிழ் (Tamil)</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">{t('theme')}</label>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => { setTheme('light'); showSuccess(); }}
              className={`btn ${theme === 'light' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flex: 1 }}
            >
              {t('theme_light')}
            </button>
            <button
              onClick={() => { setTheme('dark'); showSuccess(); }}
              className={`btn ${theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flex: 1 }}
            >
              {t('theme_dark')}
            </button>
          </div>
        </div>
      </div>

      {/* Accessibility Card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h3 style={{ fontSize: '16px', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>{t('accessibility')}</h3>

        <div className="form-group">
          <label className="form-label">{t('font_size')}</label>
          <select className="form-select" value={fontSize} onChange={handleFontSizeChange}>
            <option value="small">{t('font_small')}</option>
            <option value="medium">{t('font_medium')}</option>
            <option value="large">{t('font_large')}</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontSize: '14px' }}>
            <input
              type="checkbox"
              checked={contrast}
              onChange={(e) => { setContrast(e.target.checked); showSuccess(); }}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <strong>{t('high_contrast')}</strong>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontSize: '14px' }}>
            <input
              type="checkbox"
              checked={reduceMotion}
              onChange={(e) => { setReduceMotion(e.target.checked); showSuccess(); }}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <strong>{t('reduce_motion')}</strong>
          </label>
        </div>
      </div>

      {/* Privacy & Data Management Card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h3 style={{ fontSize: '16px', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>Data Privacy</h3>
        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
          Manage your logs and diagnostic records generated during conversational assist turns.
        </p>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '8px' }}>
          <button
            onClick={handleClearHistory}
            className="btn btn-secondary"
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--color-error)', borderColor: 'var(--color-border)' }}
          >
            <Trash2 size={16} /> {t('clear_history')}
          </button>
          
          <button
            onClick={handleDownloadData}
            className="btn btn-secondary"
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <Download size={16} /> {t('download_data')}
          </button>
        </div>
      </div>

    </div>
  );
};
export default SettingsPage;
