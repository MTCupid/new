import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Image as ImageIcon, Sparkles, MapPin, X } from 'lucide-react';
import { api } from '../services/api';

export const ComplaintNewPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [descriptionRaw, setDescriptionRaw] = useState('');
  const [location, setLocation] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // State for AI structured preview step
  const [aiDraft, setAiDraft] = useState<any | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields once AI extracts them (user can edit before final submission)
  const [editableCategory, setEditableCategory] = useState('Other');
  const [editableDescription, setEditableDescription] = useState('');
  const [editableLocation, setEditableLocation] = useState('');
  const [editableSeverity, setEditableSeverity] = useState('Medium');

  useEffect(() => {
    const desc = searchParams.get('description');
    const cat = searchParams.get('category');
    if (desc) {
      setDescriptionRaw(desc);
    }
    if (cat) {
      setEditableCategory(cat);
    }
  }, [searchParams]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5MB limit. Please upload a smaller photo.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
  };

  const handleGenerateAIDraft = async () => {
    if (!descriptionRaw.trim()) {
      alert("Please describe the issue first.");
      return;
    }
    
    setIsAnalyzing(true);
    
    // Simulate AI extraction delay
    setTimeout(async () => {
      try {
        const payload = {
          description_raw: descriptionRaw,
          location: location || "MG Road, near Sector 4, Lucknow",
          category: editableCategory,
          image_url: imagePreview
        };
        
        const res = await api.createComplaint(payload);
        if (res.success && res.data) {
          const comp = res.data;
          setAiDraft(comp);
          setEditableCategory(comp.category);
          setEditableDescription(comp.description_ai_generated);
          setEditableLocation(comp.location);
          // Set simulated severity based on category
          if (comp.category === 'Roads' || comp.category === 'Water') {
            setEditableSeverity('High');
          } else {
            setEditableSeverity('Medium');
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsAnalyzing(false);
      }
    }, 1500);
  };

  const handleFinalSubmit = async () => {
    if (!editableDescription.trim() || !editableLocation.trim()) {
      alert("Please ensure description and location fields are filled.");
      return;
    }
    
    setIsSubmitting(true);
    
    // Simulating final submission saving to mock DB / server update
    setTimeout(() => {
      const list = JSON.parse(localStorage.getItem('ss_complaints') || '[]');
      
      const finalizedComplaint = {
        ...aiDraft,
        category: editableCategory,
        description_ai_generated: editableDescription,
        location: editableLocation,
        status: 'Submitted',
        severity: editableSeverity,
        created_at: new Date().toISOString()
      };
      
      // Update local storage
      const filtered = list.filter((c: any) => c.id !== aiDraft.id);
      filtered.unshift(finalizedComplaint);
      localStorage.setItem('ss_complaints', JSON.stringify(filtered));
      
      setIsSubmitting(false);
      navigate(`/complaints/${aiDraft.id}`);
    }, 1000);
  };

  return (
    <div className="complaint-new-page animate-slide-up" style={{ maxWidth: '650px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ padding: '8px 12px' }}>
          <ArrowLeft size={16} />
        </button>
        <h2 style={{ fontSize: '24px' }}>Report Civic Issue</h2>
      </div>

      {!aiDraft ? (
        /* Step 1: Raw Input Form */
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h3 style={{ fontSize: '18px', marginBottom: '4px' }}>Describe the problem</h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
              Speak or write details about potholes, garbage collection issues, broken water pipelines, or non-functional streetlights in your neighborhood.
            </p>
          </div>

          <div className="form-group">
            <label className="form-label">Issue Description</label>
            <textarea
              className="form-textarea"
              rows={4}
              placeholder="e.g. There is a huge garbage pile smelling terrible on Sector 4 road..."
              value={descriptionRaw}
              onChange={(e) => setDescriptionRaw(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Location Details</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={18} style={{ color: 'var(--color-accent)' }} />
              <input
                type="text"
                className="form-input"
                placeholder="Street name, landmark, colony, city..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          {/* Image Upload Option */}
          <div className="form-group">
            <label className="form-label">Attach Photo (Optional)</label>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
              <label style={{
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                border: '2px dashed var(--color-border)',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: 600,
                color: 'var(--color-text-secondary)'
              }}>
                <ImageIcon size={18} />
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: 'none' }}
                />
              </label>

              {imagePreview && (
                <div style={{ position: 'relative', width: '80px', height: '80px' }}>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
                  />
                  <button
                    onClick={handleRemoveImage}
                    style={{
                      position: 'absolute', top: '-6px', right: '-6px', width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'var(--color-error)', color: '#FFF', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}
                  >
                    <X size={12} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleGenerateAIDraft}
            disabled={isAnalyzing || !descriptionRaw.trim()}
            className="btn btn-primary"
            style={{ width: '100%', padding: '14px', marginTop: '10px' }}
          >
            {isAnalyzing ? (
              <span className="flex align-center justify-center gap-2">
                <span className="pulse" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#FFF' }}></span>
                AI Analyzing Issue & Drafting Complaint...
              </span>
            ) : (
              <span className="flex align-center justify-center gap-2">
                <Sparkles size={18} /> Draft Complaint with AI
              </span>
            )}
          </button>
        </div>
      ) : (
        /* Step 2: Editable AI structured draft */
        <div className="card animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{
            display: 'flex', gap: '10px', backgroundColor: 'rgba(224,138,62,0.06)', padding: '16px', borderRadius: '12px', border: '1px solid var(--color-accent-light)'
          }}>
            <Sparkles size={20} style={{ color: 'var(--color-accent)', flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h4 style={{ fontSize: '14px', color: 'var(--color-accent)', fontWeight: 700 }}>AI Structuring Completed</h4>
              <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0 }}>
                SevaSaathi has cleaned up the description, detected the department category, and assigned severity. Please verify before submitting.
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={editableCategory}
                onChange={(e) => setEditableCategory(e.target.value)}
              >
                {['Roads', 'Water', 'Electricity', 'Sanitation', 'Public Safety', 'Other'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Severity Level</label>
              <select
                className="form-select"
                value={editableSeverity}
                onChange={(e) => setEditableSeverity(e.target.value)}
              >
                {['Low', 'Medium', 'High'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">AI Polished Complaint Description</label>
            <textarea
              className="form-textarea"
              rows={4}
              value={editableDescription}
              onChange={(e) => setEditableDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Location Address</label>
            <input
              type="text"
              className="form-input"
              value={editableLocation}
              onChange={(e) => setEditableLocation(e.target.value)}
            />
          </div>

          {imagePreview && (
            <div>
              <h4 className="form-label">Attached Photo</h4>
              <img
                src={imagePreview}
                alt="Submitted Photo"
                style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '12px', border: '1px solid var(--color-border)' }}
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
            <button
              onClick={() => setAiDraft(null)}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              Start Over
            </button>
            <button
              onClick={handleFinalSubmit}
              disabled={isSubmitting}
              className="btn btn-primary"
              style={{ flex: 2 }}
            >
              {isSubmitting ? "Submitting..." : "Confirm & Submit Complaint"}
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
export default ComplaintNewPage;
