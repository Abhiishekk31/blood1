import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import { BloodGroupBadge } from '../components/Badges';

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [inventory, setInventory] = useState([]);
  const [requestCount, setRequestCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      client.get('/inventory'),
      client.get('/requests')
    ]).then(([invRes, reqRes]) => {
      setInventory(invRes.data);
      setRequestCount(reqRes.data.length);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const totalUnits = inventory.reduce((sum, item) => sum + item.units_available, 0);

  return (
    <div className="page">
      <div className="dashboard-header">
        <div className="dashboard-header-top">
          <div>
            <h1>Hello, {user?.name?.split(' ')[0]} 👋</h1>
            <div className="role">
              {user?.role === 'admin' ? '🛡️ Administrator' : '❤️ Donor'}
              {user?.blood_group ? ` • ${user.blood_group}` : ''}
              <span style={{ marginLeft: 12, color: 'rgba(255,255,255,0.7)', textDecoration: 'underline', cursor: 'pointer' }} onClick={() => navigate('/profile')}>Edit Profile</span>
            </div>
          </div>
          <button className="logout-btn" onClick={() => { logout(); navigate('/login'); }}>
            Logout
          </button>
        </div>
      </div>

      <div className="stats-row" style={{ marginTop: 20 }}>
        <div className="card stat-card">
          <div className="number">{requestCount}</div>
          <div className="label">Open Requests</div>
        </div>
        <div className="card stat-card highlight">
          <div className="number">{totalUnits}</div>
          <div className="label">Total Units</div>
        </div>
      </div>

      <h2 className="section-title">Blood Inventory</h2>
      <div className="inventory-grid">
        {inventory.map(item => (
          <div key={item.blood_group} className="card inventory-card">
            <BloodGroupBadge bloodGroup={item.blood_group} small />
            <div className="units">{item.units_available}</div>
            <div className="units-label">units</div>
          </div>
        ))}
      </div>

      <h2 className="section-title">Quick Actions</h2>
      <div className="actions-grid">
        <button className="action-btn" style={{ background: '#E74C3C' }} onClick={() => navigate('/requests/create')}>
          <span className="icon">🆘</span>
          <span className="text">New Request</span>
        </button>
        <button className="action-btn" style={{ background: '#27AE60' }} onClick={() => navigate('/donations/log')}>
          <span className="icon">💉</span>
          <span className="text">Log Donation</span>
        </button>
        <button className="action-btn" style={{ background: '#3498DB' }} onClick={() => navigate('/requests')}>
          <span className="icon">📋</span>
          <span className="text">View Requests</span>
        </button>
        <button className="action-btn" style={{ background: '#8E44AD' }} onClick={() => navigate('/donations')}>
          <span className="icon">📊</span>
          <span className="text">My Donations</span>
        </button>
      </div>
    </div>
  );
}
