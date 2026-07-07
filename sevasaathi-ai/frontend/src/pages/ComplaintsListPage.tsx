import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, Calendar, MapPin, Eye, FileText, Plus } from 'lucide-react';
import { api } from '../services/api';

interface Complaint {
  id: string;
  category: string;
  description_raw: string;
  description_ai_generated: string;
  location: string;
  status: string;
  created_at: string;
}

export const ComplaintsListPage: React.FC = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(false);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await api.getComplaints();
      if (res.success && res.data) {
        let list = res.data;
        
        // Filter locally
        if (filterCategory !== 'All') {
          list = list.filter((c: any) => c.category === filterCategory);
        }
        if (filterStatus !== 'All') {
          list = list.filter((c: any) => c.status === filterStatus);
        }
        
        setComplaints(list);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [filterCategory, filterStatus]);

  const getStatusBadge = (status: string) => {
    if (status === 'Submitted') return <span className="badge badge-info">Submitted</span>;
    if (status === 'Acknowledged') return <span className="badge badge-warning">Acknowledged</span>;
    if (status === 'In Progress') return <span className="badge badge-warning">In Progress</span>;
    if (status === 'Resolved') return <span className="badge badge-success">Resolved</span>;
    return <span className="badge badge-neutral">{status}</span>;
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (err) {
      return isoString;
    }
  };

  return (
    <div className="complaints-list-page animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Header and CTA */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '28px' }}>Complaint Tracking</h2>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '4px' }}>Monitor and track the progress of your reported civic issues.</p>
        </div>
        <button onClick={() => navigate('/complaints/new')} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={18} /> File New Complaint
        </button>
      </div>

      {/* Filters Bar */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', padding: '16px', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary)', fontSize: '14px', fontWeight: 600 }}>
          <Filter size={16} /> Filters:
        </div>
        
        {/* Category Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Category</span>
          <select
            className="form-select"
            style={{ padding: '6px 12px', fontSize: '13px', width: '130px' }}
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="All">All</option>
            {['Roads', 'Water', 'Electricity', 'Sanitation', 'Public Safety', 'Other'].map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Status</span>
          <select
            className="form-select"
            style={{ padding: '6px 12px', fontSize: '13px', width: '130px' }}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {['Submitted', 'Acknowledged', 'In Progress', 'Resolved'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Complaints Grid/List */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {[1, 2].map(n => (
            <div key={n} className="card shimmer" style={{ height: '120px' }}></div>
          ))}
        </div>
      ) : complaints.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 24px', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', maxWidth: '400px', margin: '0 auto' }}>
          <FileText size={48} style={{ color: 'var(--color-text-muted)' }} />
          <h4>No Complaints Filed</h4>
          <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', margin: 0 }}>You haven't submitted any civic complaints yet or none match your filter rules.</p>
          <button onClick={() => navigate('/complaints/new')} className="btn btn-accent mt-2">Report a Civic Issue</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {complaints.map(comp => (
            <div 
              key={comp.id} 
              className="card" 
              onClick={() => navigate(`/complaints/${comp.id}`)}
              style={{
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px',
                padding: '20px',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span className="badge badge-neutral" style={{ fontWeight: 'bold' }}>{comp.category}</span>
                  <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>ID: {comp.id}</span>
                  {getStatusBadge(comp.status)}
                </div>
                
                <h4 style={{ fontSize: '15px', color: 'var(--color-text-primary)', fontWeight: 600 }}>
                  {comp.description_ai_generated}
                </h4>
                
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', color: 'var(--color-text-muted)', fontSize: '12px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={14} /> {comp.location}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={14} /> Filed: {formatDate(comp.created_at)}
                  </span>
                </div>
              </div>

              <button className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', fontSize: '13px' }}>
                <Eye size={16} /> Track Status
              </button>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
export default ComplaintsListPage;
