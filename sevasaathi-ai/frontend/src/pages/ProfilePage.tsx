import React, { useState, useEffect } from 'react';

import { MapPin, Award, CheckCircle, FileText, Shield } from 'lucide-react';
import { api } from '../services/api';

export const ProfilePage: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Edit fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [income, setIncome] = useState('');
  const [occupation, setOccupation] = useState('');
  const [age, setAge] = useState(30);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.getUser();
      if (res.success && res.data) {
        const u = res.data;
        setUser(u);
        setName(u.name);
        setPhone(u.phone);
        setEmail(u.email);
        setState(u.state);
        setDistrict(u.district);
        setIncome(u.income_bracket);
        setOccupation(u.occupation);
        setAge(u.age);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { name, phone, email, state, district, income_bracket: income, occupation, age };
      const res = await api.updateUser(payload);
      if (res.success) {
        setIsEditing(false);
        fetchProfile();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !user) {
    return <div className="card shimmer" style={{ height: '350px' }}></div>;
  }

  return (
    <div className="profile-page animate-slide-up" style={{ maxWidth: '750px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Identity Card Banner */}
      <div className="card" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '24px',
        flexWrap: 'wrap',
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-primary-light)'
      }}>
        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-primary)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
          fontWeight: 'bold',
          border: '3px solid var(--color-accent)'
        }}>
          {user?.name ? user.name.charAt(0) : 'U'}
        </div>
        <div>
          <h2 style={{ fontSize: '22px' }}>{user?.name || 'Citizen'}</h2>
          <p style={{ color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', marginTop: '2px' }}>
            <MapPin size={14} style={{ color: 'var(--color-accent)' }} /> {user?.district}, {user?.state}
          </p>
          <span className="badge badge-success" style={{ marginTop: '8px', fontSize: '10px' }}>✓ Verified e-KYC Profile (Demo)</span>
        </div>
      </div>

      {/* Activity Statistics Strip */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
        gap: '16px',
        textAlign: 'center'
      }}>
        <div className="card" style={{ padding: '16px' }}>
          <FileText size={20} style={{ color: 'var(--color-primary-light)', marginBottom: '8px' }} />
          <span style={{ fontSize: '20px', fontWeight: 'bold', display: 'block' }}>3</span>
          <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Complaints Filed</span>
        </div>
        <div className="card" style={{ padding: '16px' }}>
          <CheckCircle size={20} style={{ color: 'var(--color-success)', marginBottom: '8px' }} />
          <span style={{ fontSize: '20px', fontWeight: 'bold', display: 'block' }}>1</span>
          <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Issues Resolved</span>
        </div>
        <div className="card" style={{ padding: '16px' }}>
          <Award size={20} style={{ color: 'var(--color-accent)', marginBottom: '8px' }} />
          <span style={{ fontSize: '20px', fontWeight: 'bold', display: 'block' }}>4</span>
          <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>Eligible Schemes</span>
        </div>
      </div>

      {/* Profile Details Form */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '18px' }}>Personal Profile Settings</h3>
          {!isEditing && (
            <button onClick={() => setIsEditing(true)} className="btn btn-secondary" style={{ padding: '6px 16px', fontSize: '13px' }}>
              Edit Details
            </button>
          )}
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={!isEditing}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Number</label>
              <input
                type="text"
                className="form-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={!isEditing}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!isEditing}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Age</label>
              <input
                type="number"
                className="form-input"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                disabled={!isEditing}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">District</label>
              <input
                type="text"
                className="form-input"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                disabled={!isEditing}
              />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input
                type="text"
                className="form-input"
                value={state}
                onChange={(e) => setState(e.target.value)}
                disabled={!isEditing}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Occupation</label>
              <select
                className="form-select"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                disabled={!isEditing}
              >
                <option value="Agriculture/Farmer">Agriculture / Farmer</option>
                <option value="Student">Student</option>
                <option value="Self-Employed / Vendor">Self-Employed / Vendor</option>
                <option value="Private Service">Private Sector Service</option>
                <option value="Government Employee">Government Employee</option>
                <option value="Unemployed / Homemaker">Unemployed / Homemaker</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Annual Income Bracket</label>
              <select
                className="form-select"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                disabled={!isEditing}
              >
                <option value="Below ₹2.5 Lakhs">Below ₹2.5 Lakhs</option>
                <option value="₹2.5 Lakhs - ₹5 Lakhs">₹2.5 Lakhs - ₹5 Lakhs</option>
                <option value="₹5 Lakhs - ₹10 Lakhs">₹5 Lakhs - ₹10 Lakhs</option>
                <option value="Above ₹10 Lakhs">Above ₹10 Lakhs</option>
              </select>
            </div>
          </div>

          {isEditing && (
            <div style={{ display: 'flex', gap: '12px', marginTop: '12px', alignSelf: 'flex-end' }}>
              <button type="button" onClick={() => { setIsEditing(false); fetchProfile(); }} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" style={{ padding: '8px 24px' }}>
                Save Profile
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Privacy Notice Strip */}
      <div style={{
        display: 'flex', gap: '10px', backgroundColor: 'var(--color-bg)', padding: '16px', borderRadius: '16px', border: '1px solid var(--color-border)'
      }}>
        <Shield size={18} style={{ color: 'var(--color-text-muted)', flexShrink: 0, marginTop: '2px' }} />
        <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', margin: 0 }}>
          <strong>Trust & Data Protection:</strong> Your profile data is stored locally within this session's sandbox database. We do not transmit document proofs to public networks; data is solely used to verify scheme matchmaking eligibility algorithms.
        </p>
      </div>

    </div>
  );
};
export default ProfilePage;
