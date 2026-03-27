import { useState, useEffect } from 'react';
import client from '../api/client';
import { BloodGroupBadge, UrgencyBadge } from '../components/Badges';

export default function AdminDashboardScreen() {
  const [activeTab, setActiveTab] = useState('requests');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === 'requests' ? '/requests/admin/all' : '/users';
      const res = await client.get(endpoint);
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  const updateRequestStatus = async (id, status) => {
    try {
      await client.patch(`/requests/${id}/status`, { status });
      fetchData(); // Refresh list
    } catch (e) {
      alert(e.message || 'Update failed');
    }
  };

  const deleteUser = async (id) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await client.delete(`/users/${id}`);
      fetchData(); // Refresh list
    } catch (e) {
      alert(e.message || 'Delete failed');
    }
  };

  return (
    <div className="page" style={{ paddingBottom: 100 }}>
      <div className="list-header">
        <h2>Admin Management</h2>
      </div>

      <div className="tab-bar">
        <button className={`tab-item ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('requests')}>
          All Requests
        </button>
        <button className={`tab-item ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}>
          Users
        </button>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner"></div></div>
      ) : activeTab === 'requests' ? (
        data.map(req => (
          <div key={req.id} className="card" style={{ opacity: req.status !== 'open' ? 0.7 : 1 }}>
            <div className="request-header">
              <div style={{ display: 'flex', gap: 8 }}>
                <BloodGroupBadge bloodGroup={req.blood_group} />
                <span style={{ fontSize: 12, fontWeight: 700, padding: '4px 8px', borderRadius: 4, background: req.status === 'fulfilled' ? '#D5F5E3' : '#F0F0F0', color: req.status === 'fulfilled' ? '#27AE60' : 'inherit', textTransform: 'uppercase' }}>
                  {req.status === 'fulfilled' ? 'APPROVED' : req.status}
                </span>
              </div>
              <UrgencyBadge urgency={req.urgency} />
            </div>
            <div className="hospital-name">{req.hospital_name}</div>
            <div className="detail-row">
              <span>By: {req.requester_name}</span>
              {req.requester_phone && <span> | 📞 {req.requester_phone}</span>}
              {req.requester_email && <span style={{ marginLeft: 8 }}>| ✉️ {req.requester_email}</span>}
            </div>
            <div className="detail-row">
              <span>📍 {req.city}</span> | <span>📦 {req.units_needed} units</span>
            </div>
            
            {req.status === 'open' && (
              <div className="status-actions">
                <button className="btn btn-outline btn-small" style={{ borderColor: '#27AE60', color: '#27AE60', background: '#D5F5E3' }}
                  onClick={() => updateRequestStatus(req.id, 'fulfilled')}>Approve & Deduct</button>
                <button className="btn btn-outline btn-small" style={{ borderColor: '#E74C3C', color: '#E74C3C' }}
                  onClick={() => updateRequestStatus(req.id, 'cancelled')}>Cancel</button>
              </div>
            )}
          </div>
        ))
      ) : (
        data.map(user => (
          <div key={user.id} className="card user-row">
            <div style={{ flex: 1 }}>
              <div className="user-name">{user.name}</div>
              <div className="user-email">{user.email}</div>
              
              <div className="user-meta">
                <span className={`role-tag ${user.role}`}>{user.role.toUpperCase()}</span>
                {user.blood_group && <BloodGroupBadge bloodGroup={user.blood_group} small />}
              </div>
              
              <div className="user-details">
                <span>📍 {user.city || 'No city'}</span>
                <span>📞 {user.phone || 'No phone'}</span>
                {user.last_donated_at && <span>🩸 Last: {new Date(user.last_donated_at).toLocaleDateString()}</span>}
              </div>
            </div>
            
            {user.role !== 'admin' && (
              <button className="delete-btn" onClick={() => deleteUser(user.id)}>🗑️</button>
            )}
          </div>
        ))
      )}
    </div>
  );
}
