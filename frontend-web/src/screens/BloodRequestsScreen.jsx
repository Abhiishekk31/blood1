import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { BloodGroupBadge, UrgencyBadge } from '../components/Badges';

const BLOOD_GROUPS = ['All', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export default function BloodRequestsScreen() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = filter !== 'All' ? { blood_group: filter } : {};
      const res = await client.get('/requests', { params });
      setRequests(res.data);
    } finally {
      setLoading(false);
    }
  };

  const updateRequestStatus = async (id, status) => {
    try {
      await client.patch(`/requests/${id}/status`, { status });
      fetchRequests(); // Refresh list
    } catch (e) {
      alert(e.message || 'Update failed');
    }
  };

  return (
    <div className="page">
      <div className="list-header">
        <h2>Blood Requests</h2>
        <div className="count">{requests.length} open</div>
      </div>

      <div className="filter-bar">
        {BLOOD_GROUPS.map(bg => (
          <button 
            key={bg} 
            className={`filter-chip ${filter === bg ? 'active' : ''}`}
            onClick={() => setFilter(bg)}
          >
            {bg}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading"><div className="spinner"></div></div>
      ) : requests.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📭</div>
          <h3>No open blood requests</h3>
          <p>Check back later or change filter</p>
        </div>
      ) : (
        requests.map(req => (
          <div key={req.id} className="card">
            <div className="request-header">
              <BloodGroupBadge bloodGroup={req.blood_group} />
              <UrgencyBadge urgency={req.urgency} />
            </div>
            <div className="hospital-name">{req.hospital_name}</div>
            <div className="detail-row">
              <span>📍 {req.city}</span>
              <span style={{ margin: '0 8px' }}>•</span>
              <span>📦 {req.units_needed} unit(s)</span>
            </div>
            {req.description && (
              <p style={{ fontSize: 13, color: 'var(--text-light)', margin: '8px 0', lineHeight: 1.4 }}>
                {req.description}
              </p>
            )}
            <div className="card-footer" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>By {req.requester_name}</span>
                <span>{new Date(req.created_at).toLocaleDateString()}</span>
              </div>
              {(req.requester_phone || req.requester_email) && (
                <div style={{ display: 'flex', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 6, color: 'var(--text-dark)' }}>
                  {req.requester_phone && <span>📞 <a href={`tel:${req.requester_phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>{req.requester_phone}</a></span>}
                  {req.requester_email && <span>✉️ <a href={`mailto:${req.requester_email}`} style={{ color: 'inherit', textDecoration: 'none' }}>{req.requester_email}</a></span>}
                </div>
              )}
              {user?.role === 'admin' && req.status === 'open' && (
                <div className="status-actions" style={{ marginTop: 8 }}>
                  <button className="btn btn-outline btn-small" style={{ borderColor: '#27AE60', color: '#27AE60', background: '#D5F5E3' }}
                    onClick={() => updateRequestStatus(req.id, 'fulfilled')}>Approve & Deduct</button>
                  <button className="btn btn-outline btn-small" style={{ borderColor: '#E74C3C', color: '#E74C3C' }}
                    onClick={() => updateRequestStatus(req.id, 'cancelled')}>Cancel</button>
                </div>
              )}
            </div>
          </div>
        ))
      )}

      <button className="fab" onClick={() => navigate('/requests/create')}>
        + New Request
      </button>
    </div>
  );
}
