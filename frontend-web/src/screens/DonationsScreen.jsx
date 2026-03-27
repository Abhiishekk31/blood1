import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DonationsScreen() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      const res = await client.get('/donations');
      setDonations(res.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="list-header">
        <h2>My Donations</h2>
        <button className="btn btn-green btn-small" onClick={() => navigate('/donations/log')}>
          + Log
        </button>
      </div>

      <div className="hero-card" style={{ background: '#27AE60' }}>
        <div className="emoji">🩸</div>
        <h2>{donations.length} Donations</h2>
        <p style={{ color: '#D5F5E3' }}>You're a lifesaver, literally!</p>
        
        {user?.last_donated_at && (
          <div style={{ marginTop: 12, fontSize: 13, color: '#A9DFBF', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: 12 }}>
            Last donated: {new Date(user.last_donated_at).toLocaleDateString()}
          </div>
        )}
      </div>

      <h3 className="section-title">History</h3>

      {loading ? (
        <div className="loading"><div className="spinner" style={{ borderColor: 'rgba(39, 174, 96, 0.2)', borderTopColor: '#27AE60' }}></div></div>
      ) : donations.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🌱</div>
          <h3>No donations yet</h3>
          <p>Every drop counts. Log your first donation today!</p>
        </div>
      ) : (
        donations.map(don => (
          <div key={don.id} className="card">
            <div className="donation-header">
              <span style={{ fontWeight: 700, fontSize: 16 }}>{don.hospital_name || 'General Donation'}</span>
              <span className="blood-badge o-pos" style={{ background: '#27AE60' }}>{don.blood_group}</span>
            </div>
            
            <div className="donation-details">
              <span>📍 {don.city || 'No city listed'}</span>
              <span>📦 {don.units} unit(s)</span>
              <span>📅 {new Date(don.donation_date).toLocaleDateString()}</span>
            </div>
            
            {don.notes && <div className="donation-notes">"{don.notes}"</div>}
          </div>
        ))
      )}
    </div>
  );
}
