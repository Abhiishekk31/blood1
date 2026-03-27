import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export default function RegisterScreen() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [form, setForm] = useState({
    name: '', email: '', password: '', 
    blood_group: '', phone: '', city: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      return setError('Name, email, and password are required');
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    setLoading(true);
    setError('');
    try {
      await register(form);
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page" style={{ padding: 0 }}>
      <div className="auth-header" style={{ padding: '40px 20px 20px' }}>
        <div className="logo" style={{ fontSize: 40 }}>🩸</div>
        <h1 style={{ fontSize: 24 }}>Create Account</h1>
        <p>Join the blood donation community</p>
      </div>

      <div className="auth-form">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input type="text" className="form-input" 
              value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          </div>

          <div className="form-group">
            <label className="form-label">Email *</label>
            <input type="email" className="form-input" 
              value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          </div>

          <div className="form-group">
            <label className="form-label">Password *</label>
            <input type="password" className="form-input" placeholder="Min 6 characters"
              value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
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
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <button className="link-btn" onClick={() => navigate('/login')}>
          Already have an account? <span>Sign In</span>
        </button>
      </div>
    </div>
  );
}
