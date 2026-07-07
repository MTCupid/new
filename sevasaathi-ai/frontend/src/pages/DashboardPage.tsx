import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [recommendedSchemes, setRecommendedSchemes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      try {
        // Load User
        const userRes = await api.getUser();
        if (userRes.success && userRes.data) {
          setUser(userRes.data);
        }

        // Load Complaints
        const complaintsRes = await api.getComplaints();
        if (complaintsRes.success && complaintsRes.data) {
          setComplaints(complaintsRes.data);
        }

        // Load Schemes
        const schemesRes = await api.recommendSchemes();
        if (schemesRes.success && schemesRes.data) {
          setRecommendedSchemes(schemesRes.data.slice(0, 3)); // show top 3
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const getStatusBadge = (status: string) => {
    if (status === 'Submitted') return <span className="badge badge-info">Submitted</span>;
    if (status === 'Acknowledged') return <span className="badge badge-warning">Acknowledged</span>;
    if (status === 'In Progress') return <span className="badge badge-warning">In Progress</span>;
    if (status === 'Resolved') return <span className="badge badge-success">Resolved</span>;
    return <span className="badge badge-neutral">{status}</span>;
  };

  if (loading) {
    return <div className="card shimmer" style={{ height: '400px' }}></div>;
  }

  const activeComplaints = complaints.filter(c => c.status !== 'Resolved');
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;

  return (
    <div className="dashboard-page animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Greeting Banner */}
      <div style={{
        padding: '30px 24px',
        backgroundColor: 'var(--color-primary)',
        color: '#FFFFFF',
        borderRadius: '24px',
        border: '1px solid var(--color-primary-dark)',
        boxShadow: 'var(--shadow-md)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h2 style={{ color: '#FFFFFF', fontSize: '26px', margin: 0 }}>
            {getGreeting()}, {user?.name || 'Citizen'}!
          </h2>
          <p style={{ color: 'var(--color-accent-light)', fontSize: '14px', margin: '4px 0 0 0', fontWeight: 600 }}>
            Location: {user?.district}, {user?.state}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ textAlign: 'center', padding: '8px 16px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}>
            <span style={{ fontSize: '20px', fontWeight: 'bold', display: 'block' }}>{activeComplaints.length}</span>
            <span style={{ fontSize: '10px', color: '#E5E2DC' }}>Active Complaints</span>
          </div>
          <div style={{ textAlign: 'center', padding: '8px 16px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}>
            <span style={{ fontSize: '20px', fontWeight: 'bold', display: 'block' }}>{resolvedCount}</span>
            <span style={{ fontSize: '10px', color: '#E5E2DC' }}>Issues Resolved</span>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px'
      }}>
        
        {/* Left Column: Continue / Active Trackers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Continue Card */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <span className="badge badge-accent">Continue Where You Left Off</span>
            <h3 style={{ fontSize: '16px' }}>Need to update address in Aadhaar?</h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
              You were exploring documents for Aadhaar Address Update. Your checklist is at 33% completion.
            </p>
            <button 
              onClick={() => navigate('/services/serv_aadhaar_addr/documents')} 
              className="btn btn-primary" 
              style={{ padding: '8px 16px', fontSize: '13px', alignSelf: 'flex-start', marginTop: '4px' }}
            >
              Resume Checklist <ArrowRight size={14} />
            </button>
          </div>

          {/* Active Complaints Timeline Tracker */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '16px' }}>Active Complaint Status</h3>
              <a href="/complaints" onClick={(e) => { e.preventDefault(); navigate('/complaints'); }} style={{ fontSize: '12px', fontWeight: 600 }}>See All</a>
            </div>

            {activeComplaints.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', margin: 0, textAlign: 'center', padding: '20px 0' }}>
                No active complaints. File one using the Quick Action.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {activeComplaints.slice(0, 2).map(comp => (
                  <div 
                    key={comp.id}
                    onClick={() => navigate(`/complaints/${comp.id}`)}
                    style={{
                      padding: '12px', borderRadius: '12px', backgroundColor: 'var(--color-bg)', cursor: 'pointer', border: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}
                  >
                    <div>
                      <span style={{ fontSize: '10px', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>#{comp.id}</span>
                      <h4 style={{ fontSize: '13px', margin: '2px 0', lineClamp: 1, WebkitLineClamp: 1, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {comp.description_ai_generated}
                      </h4>
                    </div>
                    {getStatusBadge(comp.status)}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Tailored Schemes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '16px' }}>Top Recommended Schemes</h3>
              <a href="/schemes" onClick={(e) => { e.preventDefault(); navigate('/schemes'); }} style={{ fontSize: '12px', fontWeight: 600 }}>See All</a>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {recommendedSchemes.map(sch => (
                <div 
                  key={sch.id}
                  onClick={() => navigate('/schemes')}
                  style={{
                    padding: '12px', borderRadius: '12px', border: '1px solid var(--color-border)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px'
                  }}
                  className="dropdown-item"
                >
                  <div>
                    <h4 style={{ fontSize: '13px', fontWeight: 700 }}>{sch.name}</h4>
                    <p style={{ fontSize: '11px', color: 'var(--color-text-secondary)', margin: '2px 0' }}>{sch.benefit_summary}</p>
                  </div>
                  <span className="badge badge-success" style={{ fontSize: '10px', flexShrink: 0 }}>
                    {sch.match_percent}% Match
                  </span>
                </div>
              ))}
            </div>

            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '6px', borderTop: '1px solid var(--color-border)', paddingTop: '12px', marginTop: '4px' }}>
              <ShieldCheck size={14} /> Matching criteria: Age {user?.age}, {user?.occupation}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
export default DashboardPage;
