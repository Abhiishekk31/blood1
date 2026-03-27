import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export default function ProfileScreen() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [form, setForm] = useState({
    name: user?.name || '',
    blood_group: user?.blood_group || '', 
    phone: user?.phone || '', 
    city: user?.city || ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) return setError('Name is required');

    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await client.put(`/users/${user.id}`, form);
      await refreshUser();
      setSuccess('Profile updated successfully!');
      setTimeout(() => navigate(-1), 1500);
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page" style={{ paddingBottom: 100 }}>
      <div className="list-header">
        <h2>Edit Profile</h2>
        <button className="btn btn-outline btn-small" onClick={() => navigate(-1)}>Cancel</button>
      </div>

      <div className="card" style={{ padding: 24 }}>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" className="form-input" 
              value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          </div>

          <div className="form-group">
            <label className="form-label">Blood Group</label>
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
            <label className="form-label">Phone</label>
            <input type="tel" className="form-input" 
              value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
          </div>

          <div className="form-group">
            <label className="form-label">City</label>
            <input type="text" className="form-input" 
              value={form.city} onChange={e => setForm({...form, city: e.target.value})} />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: 20 }} disabled={loading}>
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
