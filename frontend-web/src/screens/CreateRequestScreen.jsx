import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const URGENCIES = ['low', 'medium', 'high', 'critical'];

export default function CreateRequestScreen() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [form, setForm] = useState({
    blood_group: '', units_needed: 1, 
    hospital_name: '', city: '',
    urgency: 'medium', description: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.blood_group || !form.hospital_name || !form.city) {
      return setError('Blood group, hospital, and city are required');
    }

    setLoading(true);
    setError('');
    try {
      await client.post('/requests', form);
      navigate('/requests');
    } catch (err) {
      setError(err.message || 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="list-header">
        <h2>New Blood Request</h2>
        <button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>Cancel</button>
      </div>
      <p className="page-subtitle">Fill details to broadcast a blood request</p>

      <div className="card" style={{ padding: 24 }}>
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Required Blood Group *</label>
            <div className="blood-group-grid">
              {BLOOD_GROUPS.map(bg => (
                <button type="button" key={bg} 
                  className={`blood-group-item ${form.blood_group === bg ? 'selected' : ''}`}
                  onClick={() => setForm({...form, blood_group: bg})}>
                  {bg}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Urgency Level</label>
            <div className="urgency-picker">
              {URGENCIES.map(u => (
                <button type="button" key={u}
                  className={`urgency-option urgency-${u}`}
                  style={form.urgency === u ? { opacity: 1, borderWidth: 2 } : { opacity: 0.5 }}
                  onClick={() => setForm({...form, urgency: u})}>
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Units Needed *</label>
              <input type="number" min="1" max="10" className="form-input" 
                value={form.units_needed} onChange={e => setForm({...form, units_needed: parseInt(e.target.value)})} required />
            </div>
            <div className="form-group" style={{ flex: 2 }}>
              <label className="form-label">City *</label>
              <input type="text" className="form-input" placeholder="e.g. Mumbai"
                value={form.city} onChange={e => setForm({...form, city: e.target.value})} required />
             </div>
          </div>

          <div className="form-group">
            <label className="form-label">Hospital Name *</label>
            <input type="text" className="form-input" placeholder="Where is the blood needed?"
              value={form.hospital_name} onChange={e => setForm({...form, hospital_name: e.target.value})} required />
          </div>

          <div className="form-group">
            <label className="form-label">Additional Details</label>
            <textarea className="form-input" placeholder="Patient details, contact instructions, etc."
              value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: 20 }} disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
