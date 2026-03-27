import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const { login, logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleMode, setRoleMode] = useState('user'); // 'user' or 'admin'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate('/home');
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return setError('Email and password required');
    
    setLoading(true);
    setError('');
    try {
      const loggedInUser = await login(email, password);
      
      // Role mismatch check
      if (roleMode === 'admin' && loggedInUser.role !== 'admin') {
        logout();
        setError('You do not have administration privileges.');
        setLoading(false);
        return;
      }
      if (roleMode === 'user' && loggedInUser.role === 'admin') {
        logout();
        setError('Please use the Admin login tab.');
        setLoading(false);
        return;
      }
      
      navigate(location.state?.from || '/home');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-header">
        <div className="logo">🩸</div>
        <h1>Blood Donation</h1>
        <p>Save lives, donate blood</p>
      </div>

      <div className="auth-form">
        <div className="tab-bar" style={{ marginBottom: 24, margin: '0 0 24px 0', background: 'transparent', borderBottom: 'none' }}>
          <button className={`tab-item ${roleMode === 'user' ? 'active' : ''}`}
            onClick={() => { setRoleMode('user'); setError(''); }}
            style={{ borderRadius: '20px 0 0 20px', border: '1px solid var(--border)', background: roleMode === 'user' ? 'var(--primary)' : '#FFF', color: roleMode === 'user' ? '#FFF' : 'var(--text-muted)' }}>
            Donor Login
          </button>
          <button className={`tab-item ${roleMode === 'admin' ? 'active' : ''}`}
            onClick={() => { setRoleMode('admin'); setError(''); }}
            style={{ borderRadius: '0 20px 20px 0', border: '1px solid var(--border)', background: roleMode === 'admin' ? 'var(--primary)' : '#FFF', color: roleMode === 'admin' ? '#FFF' : 'var(--text-muted)' }}>
            Admin Login
          </button>
        </div>

        <h2>{roleMode === 'admin' ? 'Admin Gateway' : 'Welcome Back'}</h2>
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <button className="link-btn" onClick={() => navigate('/register')}>
          Don't have an account? <span>Sign Up</span>
        </button>
      </div>
    </div>
  );
}
