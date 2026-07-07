import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Sparkles } from 'lucide-react';
import { api } from '../services/api';

interface StatusHistoryItem {
  status: string;
  timestamp: string;
  note: string;
}

interface Complaint {
  id: string;
  category: string;
  description_raw: string;
  description_ai_generated: string;
  location: string;
  image_url: string | null;
  status: string;
  status_history: StatusHistoryItem[];
  created_at: string;
}

export const ComplaintDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // State for AI Status Explanation Popover
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [explaining, setExplaining] = useState(false);

  const fetchComplaintDetail = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await api.getComplaintDetail(id);
      if (res.success && res.data) {
        setComplaint(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaintDetail();
  }, [id]);

  const handleSimulateStatus = async (nextStatus: string, note: string) => {
    if (!id) return;
    setIsUpdating(true);
    try {
      // Direct request to update status
      const res = await fetch(`http://localhost:8000/api/complaints/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, note })
      });
      
      if (res.ok) {
        fetchComplaintDetail();
      } else {
        // Fallback for client-only mock execution
        const list = JSON.parse(localStorage.getItem('ss_complaints') || '[]');
        const updatedList = list.map((c: any) => {
          if (c.id === id) {
            const updatedHistory = [...c.status_history, { status: nextStatus, timestamp: new Date().toISOString(), note }];
            return { ...c, status: nextStatus, status_history: updatedHistory };
          }
          return c;
        });
        localStorage.setItem('ss_complaints', JSON.stringify(updatedList));
        
        // Refresh local state directly
        const updatedComp = updatedList.find((c: any) => c.id === id);
        if (updatedComp) setComplaint(updatedComp);
      }
    } catch (err) {
      console.error("Status update backend failed, running local storage update.", err);
      // Local fallback
      const list = JSON.parse(localStorage.getItem('ss_complaints') || '[]');
      const updatedList = list.map((c: any) => {
        if (c.id === id) {
          const updatedHistory = [...c.status_history, { status: nextStatus, timestamp: new Date().toISOString(), note }];
          return { ...c, status: nextStatus, status_history: updatedHistory };
        }
        return c;
      });
      localStorage.setItem('ss_complaints', JSON.stringify(updatedList));
      const updatedComp = updatedList.find((c: any) => c.id === id);
      if (updatedComp) setComplaint(updatedComp);
    } finally {
      setIsUpdating(false);
      setAiExplanation(null); // clear explanation on status update
    }
  };

  const handleAskAIStatusGuidance = () => {
    if (!complaint) return;
    setExplaining(true);
    
    // Simulate AI response interpreting the current state in simple plain language
    setTimeout(() => {
      let explanation = "";
      if (complaint.status === 'Submitted') {
        explanation = "Your complaint has been successfully registered on the portal. Currently, a municipal supervisor is reviewing the description and assigning it to the nearest zonal response team. No action is required from you at this time.";
      } else if (complaint.status === 'Acknowledged') {
        explanation = "The Public Works department has accepted your complaint and verified the location. They are scheduling a field visit. You will see technicians dispatched soon.";
      } else if (complaint.status === 'In Progress') {
        explanation = "The dispatched crew is currently on-site working on this issue. For roads, paving and pothole repairs are underway. For streetlights, wiring checks are active. Repairs are estimated to complete in 24-48 hours.";
      } else if (complaint.status === 'Resolved') {
        explanation = "The maintenance crew has completed the repairs. The streetlight has been replaced or road defect filled, and verified by local municipal checks. The complaint is now closed. If the issue persists, click 'Reopen Complaint'.";
      }
      
      setAiExplanation(explanation);
      setExplaining(false);
    }, 1000);
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (err) {
      return isoString;
    }
  };

  if (loading) {
    return <div className="card shimmer" style={{ height: '350px' }}></div>;
  }

  if (!complaint) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <h3>Complaint not found</h3>
        <button onClick={() => navigate('/complaints')} className="btn btn-primary mt-4">Back to List</button>
      </div>
    );
  }

  // Predefined states for vertical timeline
  // (unused currentStatusIndex removed to fix TS error)

  return (
    <div className="complaint-detail-page animate-slide-up" style={{ maxWidth: '700px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <button onClick={() => navigate('/complaints')} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px' }}>
          <ArrowLeft size={16} /> Back to Trackers
        </button>
        <span style={{ fontSize: '14px', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>ID: {complaint.id}</span>
      </div>

      {/* Main Status Detail Card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className="badge badge-neutral" style={{ fontWeight: 'bold' }}>{complaint.category}</span>
            <span className="badge badge-success">{complaint.status}</span>
          </div>
          <h2 style={{ fontSize: '20px' }}>{complaint.description_ai_generated}</h2>
          
          <div style={{ display: 'flex', gap: '16px', color: 'var(--color-text-secondary)', fontSize: '13px', marginTop: '12px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={14} /> {complaint.location}</span>
          </div>
        </div>

        {complaint.image_url && (
          <div>
            <h4 style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Uploaded Attachment</h4>
            <img 
              src={complaint.image_url} 
              alt="Complaint Photo" 
              style={{ width: '100%', maxHeight: '250px', objectFit: 'cover', borderRadius: '16px', border: '1px solid var(--color-border)' }}
            />
          </div>
        )}

        {/* AI Explanation Box */}
        <div style={{
          backgroundColor: 'rgba(27,75,67,0.03)',
          border: '1px solid var(--color-primary-light)',
          borderRadius: '16px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <Sparkles size={20} style={{ color: 'var(--color-primary-light)' }} />
              <h4 style={{ fontSize: '15px', color: 'var(--color-primary-light)', fontWeight: 700 }}>Confused about current status?</h4>
            </div>
            <button 
              onClick={handleAskAIStatusGuidance} 
              disabled={explaining}
              className="btn btn-primary" 
              style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '8px' }}
            >
              {explaining ? "Explaining..." : "Ask AI Explanation"}
            </button>
          </div>
          
          {aiExplanation ? (
            <p style={{ fontSize: '14px', color: 'var(--color-text-primary)', margin: 0, padding: '12px', backgroundColor: 'var(--color-surface)', borderRadius: '8px', borderLeft: '3px solid var(--color-accent)' }}>
              🤖 {aiExplanation}
            </p>
          ) : (
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
              Let SevaSaathi explain what is happening right now, who is handling it, and what happens next.
            </p>
          )}
        </div>

        {/* Vertical Timeline */}
        <div>
          <h3 style={{ fontSize: '16px', marginBottom: '20px' }}>Tracking Timeline</h3>
          <div style={{ display: 'flex', flexDirection: 'column', position: 'relative', paddingLeft: '24px' }}>
            
            {/* Timeline Line */}
            <div style={{
              position: 'absolute', left: '7px', top: '8px', bottom: '8px', width: '2px', backgroundColor: 'var(--color-border)'
            }}></div>

            {complaint.status_history.map((step, idx) => {
              const isLatest = idx === complaint.status_history.length - 1;
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '24px', position: 'relative' }}>
                  
                  {/* Circle Indicator */}
                  <div style={{
                    position: 'absolute',
                    left: '-24px',
                    top: '4px',
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    backgroundColor: isLatest ? 'var(--color-primary)' : 'var(--color-border)',
                    border: '3px solid var(--color-surface)',
                    boxShadow: '0 0 0 1px var(--color-border)',
                    zIndex: 2
                  }}></div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: isLatest ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' }}>
                      {step.status}
                    </h4>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      <Clock size={10} style={{ marginRight: '3px' }} /> {formatDate(step.timestamp)}
                    </span>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
                    {step.note}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Demo Status Simulator Control panel for Judges */}
        <div style={{
          borderTop: '1px solid var(--color-border)',
          paddingTop: '20px',
          marginTop: '12px'
        }}>
          <h4 style={{ fontSize: '13px', color: 'var(--color-text-secondary)', marginBottom: '12px', textAlign: 'center' }}>
            🛠️ Hackathon Demo Controls (Simulate Progress)
          </h4>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              onClick={() => handleSimulateStatus('Acknowledged', 'Department supervisor assigned to PWD engineering wing.')}
              disabled={isUpdating}
              className="btn btn-secondary"
              style={{ fontSize: '12px', padding: '6px 12px', borderRadius: '8px' }}
            >
              Acknowledge
            </button>
            <button
              onClick={() => handleSimulateStatus('In Progress', 'Technician dispatched to the location to carry out repairs.')}
              disabled={isUpdating}
              className="btn btn-secondary"
              style={{ fontSize: '12px', padding: '6px 12px', borderRadius: '8px' }}
            >
              Set In Progress
            </button>
            <button
              onClick={() => handleSimulateStatus('Resolved', 'Repairs completed and validated by municipal engineer.')}
              disabled={isUpdating}
              className="btn btn-secondary"
              style={{ fontSize: '12px', padding: '6px 12px', borderRadius: '8px' }}
            >
              Resolve Complaint
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
export default ComplaintDetailPage;
