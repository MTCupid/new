import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckSquare, Square, Printer, Sparkles } from 'lucide-react';
import { api } from '../services/api';

interface Document {
  id: string;
  name: string;
  description: string;
  how_to_obtain: string;
  accepted_formats: string[];
}

export const DocumentGuidePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [service, setService] = useState<any | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchServiceAndDocs = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const res = await api.getServiceDetail(id);
        if (res.success && res.data) {
          setService(res.data);
          setDocuments(res.data.documents_details || []);
          
          // Load checked status from local storage
          const stored = localStorage.getItem(`ss_checklist_${id}`);
          if (stored) {
            setCheckedDocs(JSON.parse(stored));
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchServiceAndDocs();
  }, [id]);

  const handleToggleCheck = (docId: string) => {
    const updated = { ...checkedDocs, [docId]: !checkedDocs[docId] };
    setCheckedDocs(updated);
    localStorage.setItem(`ss_checklist_${id}`, JSON.stringify(updated));
  };

  const handlePrint = () => {
    window.print();
  };

  const getProgress = () => {
    if (documents.length === 0) return 0;
    const checkedCount = documents.filter(doc => checkedDocs[doc.id]).length;
    return Math.round((checkedCount / documents.length) * 100);
  };

  if (loading) {
    return <div className="card shimmer" style={{ height: '400px' }}></div>;
  }

  if (!service) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <h3>Service not found</h3>
        <button onClick={() => navigate('/services')} className="btn btn-primary mt-4">Back to Services</button>
      </div>
    );
  }

  const progressPercent = getProgress();

  return (
    <div className="document-guide-page animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <button onClick={() => navigate('/services')} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px' }}>
          <ArrowLeft size={16} /> Back to Services
        </button>
        <button onClick={handlePrint} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px' }}>
          <Printer size={16} /> Print Checklist
        </button>
      </div>

      {/* Main Checklist Card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div>
          <span className="badge badge-neutral" style={{ marginBottom: '8px' }}>{service.category}</span>
          <h2 style={{ fontSize: '24px' }}>{service.name} - Document Guide</h2>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '4px' }}>
            Check off the documents you have ready. We'll show your application readiness score.
          </p>
        </div>

        {/* Progress Bar */}
        <div style={{ backgroundColor: 'var(--color-bg)', padding: '16px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 600 }}>
            <span>Checklist Readiness</span>
            <span style={{ color: 'var(--color-primary-light)' }}>{progressPercent}% Complete</span>
          </div>
          <div style={{ width: '100%', height: '10px', backgroundColor: 'var(--color-border)', borderRadius: '5px', overflow: 'hidden' }}>
            <div style={{ width: `${progressPercent}%`, height: '100%', backgroundColor: 'var(--color-primary)', transition: 'width 0.3s ease' }}></div>
          </div>
        </div>

        {/* Documents Checklist List */}
        <div className="checklist-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {documents.map((doc) => {
            const isChecked = !!checkedDocs[doc.id];
            return (
              <div 
                key={doc.id} 
                className="checklist-item-card" 
                onClick={() => handleToggleCheck(doc.id)}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                  padding: '16px',
                  borderRadius: '12px',
                  border: isChecked ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                  backgroundColor: isChecked ? 'rgba(27,75,67,0.02)' : 'var(--color-surface)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {/* Checkbox Icon */}
                <div style={{ color: isChecked ? 'var(--color-primary)' : 'var(--color-text-muted)', flexShrink: 0, marginTop: '2px' }}>
                  {isChecked ? <CheckSquare size={22} /> : <Square size={22} />}
                </div>

                {/* Document Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <h3 style={{ fontSize: '16px', color: isChecked ? 'var(--color-primary)' : 'var(--color-text-primary)' }}>
                    {doc.name}
                  </h3>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
                    {doc.description}
                  </p>
                  
                  {/* How to obtain */}
                  <div style={{ fontSize: '12px', padding: '10px', backgroundColor: 'var(--color-bg)', borderRadius: '8px', borderLeft: '3px solid var(--color-accent)', marginTop: '4px' }}>
                    <strong>How to get it:</strong> {doc.how_to_obtain}
                  </div>

                  {/* Formats badge */}
                  <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                    <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontWeight: 600 }}>Accepted Formats:</span>
                    {doc.accepted_formats.map(f => (
                      <span key={f} className="badge badge-neutral" style={{ fontSize: '9px', padding: '2px 6px' }}>{f}</span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* AI Guidance Box */}
        <div style={{
          backgroundColor: 'rgba(224,138,62,0.05)',
          border: '1px solid var(--color-accent-light)',
          borderRadius: '16px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          marginTop: '12px'
        }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <Sparkles size={20} style={{ color: 'var(--color-accent)' }} />
            <h4 style={{ fontSize: '15px', color: 'var(--color-accent)', fontWeight: 700 }}>Missing a document or have an edge case?</h4>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
            Our AI Assistant can guide you on alternative document options, family affidavit consent rules, or local centers where you can register without certificates.
          </p>
          <button 
            onClick={() => navigate(`/chat?query=What if I do not have a ${encodeURIComponent(documents[0]?.name || 'required document')} for ${encodeURIComponent(service.name)}`)} 
            className="btn btn-accent" 
            style={{ width: 'fit-content', padding: '8px 16px', fontSize: '13px' }}
          >
            Ask AI Assistant
          </button>
        </div>

      </div>

    </div>
  );
};
export default DocumentGuidePage;
