import React, { useState, useEffect } from 'react';
import { medicationsAPI } from '../services/api';

export default function Medications() {
  const [medications, setMedications] = useState([]);
  const [form, setForm] = useState({ name: '', dosage: '', frequency: '', start_date: '', end_date: '', prescribed_by: '', notes: '' });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const fetchMeds = async () => {
    try {
      const res = await medicationsAPI.getAll();
      setMedications(res.data.medications);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchMeds(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      await medicationsAPI.add(form);
      setSuccess('Medication added!');
      setForm({ name: '', dosage: '', frequency: '', start_date: '', end_date: '', prescribed_by: '', notes: '' });
      setShowForm(false);
      fetchMeds();
    } catch (err) {
      setError('Failed to add medication.');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this medication?')) return;
    try {
      await medicationsAPI.delete(id);
      fetchMeds();
    } catch (err) { console.error(err); }
  };

  const frequencies = ['Once daily', 'Twice daily', 'Three times daily', 'Four times daily', 'Every morning', 'Every evening', 'Every 8 hours', 'Every 12 hours', 'As needed', 'Weekly'];
  const active = medications.filter(m => m.is_active);
  const inactive = medications.filter(m => !m.is_active);

  const MedCard = ({ med }) => (
    <div style={{ background: '#f8fafc', borderRadius: 12, padding: '16px 20px', border: '1px solid #e2ecf4', marginBottom: 12 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, background: '#fce7f3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>💊</div>
          <div>
            <h4 style={{ fontSize: 15, fontWeight: 700 }}>{med.name}</h4>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
              {med.dosage && <span style={{ fontSize: 12, background: '#e0faf5', color: '#009e86', padding: '2px 8px', borderRadius: 20 }}>💉 {med.dosage}</span>}
              {med.frequency && <span style={{ fontSize: 12, background: '#eff6ff', color: '#3b82f6', padding: '2px 8px', borderRadius: 20 }}>🔄 {med.frequency}</span>}
            </div>
            <div style={{ fontSize: 12, color: '#6b7c93', marginTop: 6 }}>
              {med.prescribed_by && <span>👨‍⚕️ Dr. {med.prescribed_by} &nbsp;|&nbsp;</span>}
              {med.start_date && <span>📅 From {new Date(med.start_date).toLocaleDateString()}</span>}
              {med.end_date && <span> to {new Date(med.end_date).toLocaleDateString()}</span>}
            </div>
            {med.notes && <p style={{ fontSize: 12, color: '#6b7c93', marginTop: 4 }}>📝 {med.notes}</p>}
          </div>
        </div>
        <button className="btn btn-danger" style={{ fontSize: 11, padding: '4px 10px' }} onClick={() => handleDelete(med.id)}>🗑</button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1>💊 Medications</h1>
          <p>Track your prescriptions and medications</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Medication'}
        </button>
      </div>

      {success && <div className="alert alert-success">✅ {success}</div>}
      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 20 }}>📝 Add New Medication</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-2" style={{ gap: '0 16px' }}>
              <div className="form-group">
                <label>Medication Name *</label>
                <input className="form-control" placeholder="e.g., Metformin 500mg" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Dosage</label>
                <input className="form-control" placeholder="e.g., 500mg, 1 tablet" value={form.dosage} onChange={e => setForm({ ...form, dosage: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Frequency</label>
                <select className="form-control" value={form.frequency} onChange={e => setForm({ ...form, frequency: e.target.value })}>
                  <option value="">Select frequency</option>
                  {frequencies.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Prescribed By</label>
                <input className="form-control" placeholder="Doctor name" value={form.prescribed_by} onChange={e => setForm({ ...form, prescribed_by: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Start Date</label>
                <input type="date" className="form-control" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input type="date" className="form-control" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Notes</label>
                <textarea className="form-control" rows={2} placeholder="Take with food, avoid alcohol..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Adding...' : '💊 Add Medication'}
            </button>
          </form>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-3" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Medications', value: medications.length, icon: '💊', color: '#fce7f3', text: '#ec4899' },
          { label: 'Active', value: active.length, icon: '✅', color: '#dcfce7', text: '#15803d' },
          { label: 'Completed', value: inactive.length, icon: '📁', color: '#f0f4f8', text: '#6b7c93' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background: s.color }}><span>{s.icon}</span></div>
            <div className="stat-value" style={{ color: s.text }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div>
          <h3 style={{ marginBottom: 16, fontSize: 16 }}>✅ Active ({active.length})</h3>
          {active.length > 0 ? active.map(m => <MedCard key={m.id} med={m} />) : (
            <div className="card" style={{ textAlign: 'center', padding: '30px', color: '#6b7c93' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>💊</div>
              <p>No active medications</p>
            </div>
          )}
        </div>
        <div>
          <h3 style={{ marginBottom: 16, fontSize: 16 }}>📁 Inactive ({inactive.length})</h3>
          {inactive.length > 0 ? inactive.map(m => <MedCard key={m.id} med={m} />) : (
            <div className="card" style={{ textAlign: 'center', padding: '30px', color: '#6b7c93' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>📂</div>
              <p>No inactive medications</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
