import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Info, ArrowRight, X } from 'lucide-react';
import { api } from '../services/api';

interface Service {
  id: string;
  name: string;
  category: string;
  description_plain: string;
  eligibility: string;
  apply_mode: string;
  avg_days: number;
}

export const ServicesPage: React.FC = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const categories = ['Identity', 'Property', 'Health', 'Education', 'Welfare', 'Utilities'];

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await api.getServices(search, selectedCategory || undefined);
      if (res.success && res.data) {
        setServices(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [search, selectedCategory]);

  const handleOpenDetail = async (id: string) => {
    try {
      const res = await api.getServiceDetail(id);
      if (res.success) {
        setSelectedService(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="services-page animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Header and Search */}
      <div className="services-header" style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h2 style={{ fontSize: '28px' }}>Government Service Finder</h2>
        <p style={{ color: 'var(--color-text-secondary)' }}>Find information, check eligibility, and discover documentation checklists for key public services.</p>
        
        {/* Search Field */}
        <div style={{
          display: 'flex', alignItems: 'center', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '16px', padding: '8px 16px', boxShadow: 'var(--shadow-sm)'
        }}>
          <Search size={20} style={{ color: 'var(--color-text-secondary)', marginRight: '10px' }} />
          <input
            type="text"
            placeholder="Search e.g. Aadhaar, Voter, Driving License..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              flex: 1, border: 'none', background: 'none', padding: '8px 0', fontSize: '15px', outline: 'none', color: 'var(--color-text-primary)'
            }}
          />
        </div>
      </div>

      {/* Category Selection Filter Pills */}
      <div className="categories-filter" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          onClick={() => setSelectedCategory(null)}
          style={{
            padding: '8px 16px',
            borderRadius: '20px',
            border: '1px solid var(--color-border)',
            backgroundColor: selectedCategory === null ? 'var(--color-primary)' : 'var(--color-surface)',
            color: selectedCategory === null ? '#FFF' : 'var(--color-text-secondary)',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: '1px solid var(--color-border)',
              backgroundColor: selectedCategory === cat ? 'var(--color-primary)' : 'var(--color-surface)',
              color: selectedCategory === cat ? '#FFF' : 'var(--color-text-secondary)',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Loading States / Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="card shimmer" style={{ height: '180px' }}></div>
          ))}
        </div>
      ) : services.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', maxWidth: '400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
          <Info size={40} style={{ color: 'var(--color-text-muted)' }} />
          <h4>No Services Found</h4>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>Try broadening your keywords or ask SevaSaathi AI in the Chat assistant directly.</p>
          <button onClick={() => navigate('/chat')} className="btn btn-primary" style={{ padding: '8px 20px' }}>Ask AI Assistant</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          {services.map(srv => (
            <div key={srv.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '180px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <span className="badge badge-neutral">{srv.category}</span>
                  <span className="badge badge-info" style={{ fontSize: '11px' }}>🕒 {srv.avg_days} Days</span>
                </div>
                <h3 style={{ fontSize: '16px', marginBottom: '8px' }}>{srv.name}</h3>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineClamp: 2, WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {srv.description_plain}
                </p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: '12px', marginTop: '12px' }}>
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 600 }}>{srv.apply_mode}</span>
                <button onClick={() => handleOpenDetail(srv.id)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  Open Details <ArrowRight size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal Overlay */}
      {selectedService && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <div className="card" style={{
            maxWidth: '550px', width: '100%', position: 'relative', display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '90vh', overflowY: 'auto'
          }}>
            <button 
              onClick={() => setSelectedService(null)} 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)' }}
            >
              <X size={20} />
            </button>

            <div>
              <span className="badge badge-neutral" style={{ marginBottom: '8px' }}>{selectedService.category}</span>
              <h2 style={{ fontSize: '20px' }}>{selectedService.name}</h2>
            </div>

            <div>
              <h4 style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>Description</h4>
              <p style={{ fontSize: '14px', color: 'var(--color-text-primary)', lineHeight: 1.5 }}>{selectedService.description_plain}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <h4 style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '2px' }}>Application Mode</h4>
                <p style={{ fontSize: '14px', fontWeight: 600 }}>{selectedService.apply_mode}</p>
              </div>
              <div>
                <h4 style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '2px' }}>Avg Processing Time</h4>
                <p style={{ fontSize: '14px', fontWeight: 600 }}>🕒 {selectedService.avg_days} Days</p>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '4px' }}>Eligibility</h4>
              <p style={{ fontSize: '14px', color: 'var(--color-text-primary)' }}>{selectedService.eligibility}</p>
            </div>

            <div>
              <h4 style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Required Documents ({selectedService.documents_details?.length || 0})</h4>
              <ul style={{ paddingLeft: '20px', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {selectedService.documents_details?.map((doc: any) => (
                  <li key={doc.id} style={{ color: 'var(--color-text-primary)' }}>
                    <strong>{doc.name}</strong> - <span style={{ color: 'var(--color-text-secondary)', fontSize: '12px' }}>{doc.description}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', gap: '12px', borderTop: '1px solid var(--color-border)', paddingTop: '16px', marginTop: '8px' }}>
              <button
                onClick={() => {
                  setSelectedService(null);
                  navigate(`/services/${selectedService.id}/documents`);
                }}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                See Checklist
              </button>
              <button
                onClick={() => {
                  setSelectedService(null);
                  navigate(`/chat?query=How do I apply for ${encodeURIComponent(selectedService.name)}`);
                }}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Ask AI Assistant
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
export default ServicesPage;
