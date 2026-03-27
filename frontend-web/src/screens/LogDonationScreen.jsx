import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export default function LogDonationScreen() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [form, setForm] = useState({
    blood_group: user?.blood_group || '', 
    units_donated: 1, 
    hospital_name: '', 
    city: user?.city || '',
    donation_date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.blood_group || !form.hospital_name || !form.city || !form.donation_date) {
      return setError('All required fields must be filled');
    }

    setLoading(true);
    setError('');
    try {
      await client.post('/donations', {
        blood_group: form.blood_group,
        units: form.units_donated,
        donation_date: form.donation_date,
        hospital_name: form.hospital_name,
        city: form.city,
        notes: form.notes
      });
      await refreshUser(); // Update last_donated_at
      navigate('/donations');
    } catch (err) {
      setError(err.message || 'Failed to log donation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="list-header">
        <h2>Log Donation</h2>
        <button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>Cancel</button>
      </div>
      <p className="page-subtitle">Record your recent blood donation</p>

      <div className="card" style={{ padding: 24 }}>
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Blood Group Donated *</label>
            <div className="blood-group-grid">
              {BLOOD_GROUPS.map(bg => (
                <button type="button" key={bg} 
                  className={`blood-group-item ${form.blood_group === bg ? 'selected-green' : ''}`}
                  style={{ minWidth: 50, padding: '8px 12px' }}
                  onClick={() => setForm({...form, blood_group: bg})}>
                  {bg}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Units Donated *</label>
              <input type="number" min="1" max="5" className="form-input" 
                value={form.units_donated} onChange={e => setForm({...form, units_donated: parseInt(e.target.value)})} required />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Date *</label>
              <input type="date" className="form-input" 
                value={form.donation_date} onChange={e => setForm({...form, donation_date: e.target.value})} required />
             </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Hospital</label>
              <input type="text" className="form-input" placeholder="Name"
                value={form.hospital_name} onChange={e => setForm({...form, hospital_name: e.target.value})} required />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">City *</label>
              <input type="text" className="form-input" placeholder="City"
                value={form.city} onChange={e => setForm({...form, city: e.target.value})} required />
             </div>
          </div>

          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-input" placeholder="Any specific details about the donation?"
              value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} 
              style={{ minHeight: 60 }} />
          </div>

          <button type="submit" className="btn btn-green" style={{ width: '100%', marginTop: 20 }} disabled={loading}>
            {loading ? 'Logging...' : 'Save Donation Entry'}
          </button>
        </form>
      </div>
    </div>
  );
}
