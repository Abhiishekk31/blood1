import { useState, useEffect } from 'react';
import client from '../api/client';
import { BloodGroupBadge } from '../components/Badges';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export default function InventoryScreen() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingFlags, setEditingFlags] = useState({});
  const [editValues, setEditValues] = useState({});

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const res = await client.get('/inventory');
      const invMap = {};
      res.data.forEach(item => { invMap[item.blood_group] = item; });
      
      const fullInventory = BLOOD_GROUPS.map(bg => ({
        blood_group: bg,
        units_available: invMap[bg]?.units_available || 0,
        last_updated: invMap[bg]?.last_updated || null
      }));
      setInventory(fullInventory);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (bg, currentUnits) => {
    setEditingFlags(prev => ({ ...prev, [bg]: true }));
    setEditValues(prev => ({ ...prev, [bg]: currentUnits }));
  };

  const handleSave = async (bg) => {
    const units = editValues[bg];
    if (units < 0) return alert('Units cannot be negative');

    try {
      await client.put(`/inventory/${encodeURIComponent(bg)}`, { units_available: units });
      setEditingFlags(prev => ({ ...prev, [bg]: false }));
      fetchInventory(); // Refresh to get new timestamp
    } catch (e) {
      alert(e.message || 'Failed to update inventory');
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  return (
    <div className="page" style={{ paddingBottom: 100 }}>
      <div className="list-header">
        <h2>Stock Management</h2>
      </div>
      <p className="page-subtitle">Manually adjust blood bank inventory levels</p>

      <div className="inventory-admin-grid">
        {inventory.map(item => {
          const isLowStock = item.units_available < 10;
          const isEditing = editingFlags[item.blood_group];
          const editValue = editValues[item.blood_group] ?? item.units_available;

          return (
            <div key={item.blood_group} className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <BloodGroupBadge bloodGroup={item.blood_group} />
                <div className="stock-indicator" style={{ background: isLowStock ? '#FDEDEC' : '#D5F5E3', color: isLowStock ? '#C0392B' : '#27AE60' }}>
                  <span style={{ fontSize: 8 }}>{isLowStock ? '🔴' : '🟢'}</span>
                  {isLowStock ? 'LOW STOCK' : 'HEALTHY'}
                </div>
              </div>

              {isEditing ? (
                <div className="edit-row">
                  <button className="edit-btn" style={{ background: '#E74C3C' }} 
                    onClick={() => setEditValues(prev => ({ ...prev, [item.blood_group]: Math.max(0, editValue - 1) }))}>-</button>
                  <input type="number" className="edit-input" min="0" 
                    value={editValue} onChange={e => setEditValues(prev => ({ ...prev, [item.blood_group]: parseInt(e.target.value) || 0 }))} />
                  <button className="edit-btn" style={{ background: '#27AE60' }} 
                    onClick={() => setEditValues(prev => ({ ...prev, [item.blood_group]: editValue + 1 }))}>+</button>
                  <button className="btn btn-primary btn-small" style={{ marginLeft: 8 }} 
                    onClick={() => handleSave(item.blood_group)}>Save</button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 12, marginBottom: 4 }}>
                  <span style={{ fontSize: 32, fontWeight: 800 }}>{item.units_available}</span>
                  <span style={{ fontSize: 13, color: 'var(--text-light)', marginLeft: 6 }}>units</span>
                  <button className="edit-trigger" onClick={() => handleEdit(item.blood_group, item.units_available)}>✏️ Adjust</button>
                </div>
              )}

              {item.last_updated && (
                <div className="last-updated">
                  Updated: {new Date(item.last_updated).toLocaleString()}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
