import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, ListTodo, FileText, Award, ArrowRight, CheckCircle } from 'lucide-react';

export const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Redirect to Chat with the search query prefilled
      navigate(`/chat?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleQuickAction = (route: string) => {
    navigate(route);
  };

  const popularServices = [
    { id: 'serv_aadhaar_addr', name: 'Aadhaar Card Address Update', category: 'Identity', days: 7 },
    { id: 'serv_ration_new', name: 'Apply for New Ration Card', category: 'Welfare', days: 30 },
    { id: 'serv_birth_cert', name: 'Birth Certificate Application', category: 'Identity', days: 15 },
    { id: 'serv_prop_tax', name: 'Property Tax Assessment', category: 'Property', days: 1 }
  ];

  return (
    <div className="home-page animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
      
      {/* Hero Section */}
      <section className="hero" style={{
        textAlign: 'center',
        padding: '60px 20px',
        backgroundColor: 'var(--color-surface)',
        borderRadius: '24px',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '24px'
      }}>
        <div style={{ maxWidth: '800px' }}>
          <span className="badge badge-success" style={{ marginBottom: '12px' }}>AI-Powered Governance Companion</span>
          <h2 style={{ fontSize: '36px', color: 'var(--color-text-primary)', marginBottom: '12px' }}>
            {t('tagline')}
          </h2>
          <p style={{ fontSize: '18px', color: 'var(--color-text-secondary)' }}>
            {t('subtagline')}
          </p>
        </div>

        {/* Primary CTA: Big Search Input Bar */}
        <form onSubmit={handleSearchSubmit} style={{
          width: '100%',
          maxWidth: '650px',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'var(--color-bg)',
          border: '2px solid var(--color-border)',
          borderRadius: '20px',
          padding: '8px 16px',
          boxShadow: 'var(--shadow-sm)',
          gap: '12px'
        }}>
          <Search size={22} style={{ color: 'var(--color-primary-light)' }} />
          <input
            type="text"
            placeholder={t('search_placeholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              background: 'none',
              fontSize: '16px',
              padding: '8px 0',
              outline: 'none',
              color: 'var(--color-text-primary)'
            }}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px', borderRadius: '12px' }}>
            Ask AI
          </button>
        </form>

        {/* Preset Prompt Suggestions */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={() => navigate('/chat?query=How to update Aadhaar address')} className="btn btn-secondary" style={{ fontSize: '12px', padding: '6px 12px', borderRadius: '20px' }}>
            "How do I update my Aadhaar address?"
          </button>
          <button onClick={() => navigate('/chat?query=Report a broken streetlight')} className="btn btn-secondary" style={{ fontSize: '12px', padding: '6px 12px', borderRadius: '20px' }}>
            "I want to report a broken streetlight"
          </button>
        </div>
      </section>

      {/* Quick Action Cards (4 Cards) */}
      <section className="quick-actions-section">
        <h3 style={{ fontSize: '22px', marginBottom: '24px', textAlign: 'center' }}>{t('quick_actions')}</h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '24px'
        }}>
          <div className="card" onClick={() => handleQuickAction('/services')} style={{ cursor: 'pointer', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(27,75,67,0.1)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ListTodo size={24} style={{ margin: 'auto' }} />
            </div>
            <h4 style={{ fontSize: '16px' }}>{t('find_service')}</h4>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>Browse 15+ central and state services.</p>
          </div>

          <div className="card" onClick={() => handleQuickAction('/complaints/new')} style={{ cursor: 'pointer', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(224,138,62,0.1)', color: 'var(--color-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={24} style={{ margin: 'auto' }} />
            </div>
            <h4 style={{ fontSize: '16px' }}>{t('report_issue')}</h4>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>Report potholes, trash, and streetlights.</p>
          </div>

          <div className="card" onClick={() => handleQuickAction('/complaints')} style={{ cursor: 'pointer', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(62,126,224,0.1)', color: 'var(--color-info)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle size={24} style={{ margin: 'auto' }} />
            </div>
            <h4 style={{ fontSize: '16px' }}>{t('track_complaint')}</h4>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>Monitor status updates via timeline.</p>
          </div>

          <div className="card" onClick={() => handleQuickAction('/schemes')} style={{ cursor: 'pointer', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(46,158,91,0.1)', color: 'var(--color-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={24} style={{ margin: 'auto' }} />
            </div>
            <h4 style={{ fontSize: '16px' }}>{t('explore_schemes')}</h4>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>Personalized scheme recommendation quiz.</p>
          </div>
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section className="how-it-works-section" style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: '24px',
        padding: '40px 24px'
      }}>
        <h3 style={{ fontSize: '22px', marginBottom: '32px', textAlign: 'center' }}>{t('how_it_works')}</h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '32px'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ color: 'var(--color-primary-light)', fontSize: '18px' }}>{t('step1_title')}</h4>
            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{t('step1_desc')}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ color: 'var(--color-accent)', fontSize: '18px' }}>{t('step2_title')}</h4>
            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{t('step2_desc')}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ color: 'var(--color-success)', fontSize: '18px' }}>{t('step3_title')}</h4>
            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{t('step3_desc')}</p>
          </div>
        </div>
      </section>

      {/* Popular Services Carousel / Grid */}
      <section className="popular-services-section">
        <h3 style={{ fontSize: '22px', marginBottom: '24px', textAlign: 'center' }}>{t('popular_services')}</h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '24px'
        }}>
          {popularServices.map(srv => (
            <div key={srv.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '160px' }}>
              <div>
                <span className="badge badge-neutral" style={{ marginBottom: '8px' }}>{srv.category}</span>
                <h4 style={{ fontSize: '16px', marginBottom: '8px' }}>{srv.name}</h4>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: '12px', marginTop: '12px' }}>
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>🕒 Est: {srv.days} days</span>
                <button onClick={() => navigate(`/services/${srv.id}`)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  Details <ArrowRight size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust & Impact Strip */}
      <section className="impact-strip" style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-around',
        padding: '30px 16px',
        backgroundColor: 'var(--color-primary-dark)',
        color: '#FFFFFF',
        borderRadius: '24px',
        textAlign: 'center',
        gap: '24px'
      }}>
        <div>
          <h4 style={{ color: 'var(--color-accent-light)', fontSize: '24px', margin: 0 }}>50,000+</h4>
          <p style={{ fontSize: '13px', color: '#FAF9F6', margin: 0 }}>{t('stat_queries')}</p>
        </div>
        <div>
          <h4 style={{ color: 'var(--color-accent-light)', fontSize: '24px', margin: 0 }}>12+</h4>
          <p style={{ fontSize: '13px', color: '#FAF9F6', margin: 0 }}>{t('stat_languages')}</p>
        </div>
        <div>
          <h4 style={{ color: 'var(--color-accent-light)', fontSize: '24px', margin: 0 }}>24/7</h4>
          <p style={{ fontSize: '13px', color: '#FAF9F6', margin: 0 }}>{t('stat_uptime')}</p>
        </div>
      </section>

    </div>
  );
};
export default HomePage;
