import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { vitalsAPI } from '../services/api';

export default function Vitals() {
  const [vitals, setVitals] = useState([]);
  const [form, setForm] = useState({ blood_pressure_systolic: '', blood_pressure_diastolic: '', heart_rate: '', temperature: '', oxygen_saturation: '', blood_sugar: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const fetchVitals = async () => {
    try {
      const res = await vitalsAPI.getAll();
      setVitals(res.data.vitals.reverse());
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchVitals(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      await vitalsAPI.add(form);
      setSuccess('Vitals recorded successfully!');
      setForm({ blood_pressure_systolic: '', blood_pressure_diastolic: '', heart_rate: '', temperature: '', oxygen_saturation: '', blood_sugar: '' });
      setShowForm(false);
      fetchVitals();
    } catch (err) {
      setError('Failed to save vitals.');
    } finally { setLoading(false); }
  };

  const latest = vitals[vitals.length - 1];
  const chartData = vitals.slice(-10).map((v, i) => ({
    name: new Date(v.recorded_at).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    'Heart Rate': v.heart_rate,
    'Systolic BP': v.blood_pressure_systolic,
    'Diastolic BP': v.blood_pressure_diastolic,
    'SpO2': v.oxygen_saturation,
  }));

  const vitalCards = latest ? [
    { label: 'Blood Pressure', value: `${latest.blood_pressure_systolic || '--'}/${latest.blood_pressure_diastolic || '--'}`, unit: 'mmHg', icon: '🩺', normal: latest.blood_pressure_systolic < 120, normalText: 'Normal < 120/80' },
    { label: 'Heart Rate', value: latest.heart_rate || '--', unit: 'bpm', icon: '💓', normal: latest.heart_rate >= 60 && latest.heart_rate <= 100, normalText: 'Normal 60-100' },
    { label: 'Temperature', value: latest.temperature || '--', unit: '°C', icon: '🌡️', normal: latest.temperature >= 36.1 && latest.temperature <= 37.2, normalText: 'Normal 36.1-37.2' },
    { label: 'SpO2', value: latest.oxygen_saturation || '--', unit: '%', icon: '💨', normal: latest.oxygen_saturation >= 95, normalText: 'Normal ≥ 95%' },
    { label: 'Blood Sugar', value: latest.blood_sugar || '--', unit: 'mg/dL', icon: '🩸', normal: latest.blood_sugar < 140, normalText: 'Normal < 140' },
  ] : [];

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1>❤️ Vitals Monitor</h1>
          <p>Track and monitor your health vitals over time</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Record Vitals'}
        </button>
      </div>

      {success && <div className="alert alert-success">✅ {success}</div>}
      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {/* Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 20 }}>📝 Record New Vitals</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-3" style={{ gap: '0 16px' }}>
              <div className="form-group">
                <label>🩺 Systolic BP (mmHg)</label>
                <input type="number" className="form-control" placeholder="e.g., 120" min="50" max="250"
                  value={form.blood_pressure_systolic} onChange={e => setForm({ ...form, blood_pressure_systolic: e.target.value })} />
              </div>
              <div className="form-group">
                <label>🩺 Diastolic BP (mmHg)</label>
                <input type="number" className="form-control" placeholder="e.g., 80" min="30" max="150"
                  value={form.blood_pressure_diastolic} onChange={e => setForm({ ...form, blood_pressure_diastolic: e.target.value })} />
              </div>
              <div className="form-group">
                <label>💓 Heart Rate (bpm)</label>
                <input type="number" className="form-control" placeholder="e.g., 72" min="30" max="220"
                  value={form.heart_rate} onChange={e => setForm({ ...form, heart_rate: e.target.value })} />
              </div>
              <div className="form-group">
                <label>🌡️ Temperature (°C)</label>
                <input type="number" step="0.1" className="form-control" placeholder="e.g., 37.0" min="30" max="45"
                  value={form.temperature} onChange={e => setForm({ ...form, temperature: e.target.value })} />
              </div>
              <div className="form-group">
                <label>💨 Oxygen Saturation (%)</label>
                <input type="number" step="0.1" className="form-control" placeholder="e.g., 98" min="70" max="100"
                  value={form.oxygen_saturation} onChange={e => setForm({ ...form, oxygen_saturation: e.target.value })} />
              </div>
              <div className="form-group">
                <label>🩸 Blood Sugar (mg/dL)</label>
                <input type="number" className="form-control" placeholder="e.g., 90" min="30" max="600"
                  value={form.blood_sugar} onChange={e => setForm({ ...form, blood_sugar: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Saving...' : '💾 Save Vitals'}
            </button>
          </form>
        </div>
      )}

      {/* Current Vitals Cards */}
      {latest && (
        <>
          <div className="grid grid-3" style={{ marginBottom: 24 }}>
            {vitalCards.map(v => (
              <div key={v.label} className="stat-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 28 }}>{v.icon}</span>
                  <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: v.value !== '--' && v.normal ? '#dcfce7' : '#fee2e2', color: v.value !== '--' && v.normal ? '#15803d' : '#991b1b', fontWeight: 600 }}>
                    {v.value !== '--' ? (v.normal ? 'Normal' : 'Abnormal') : 'No Data'}
                  </span>
                </div>
                <div className="stat-value">{v.value} <span style={{ fontSize: 14, fontWeight: 400, color: '#6b7c93' }}>{v.unit}</span></div>
                <div className="stat-label">{v.label}</div>
                <div style={{ fontSize: 11, color: '#6b7c93', marginTop: 4 }}>{v.normalText}</div>
              </div>
            ))}
          </div>

          {/* Charts */}
          {chartData.length > 1 && (
            <div className="grid grid-2" style={{ marginBottom: 24 }}>
              <div className="card">
                <h3 style={{ marginBottom: 20 }}>📈 Heart Rate Trend</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="Heart Rate" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="card">
                <h3 style={{ marginBottom: 20 }}>📈 Blood Pressure Trend</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="Systolic BP" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="Diastolic BP" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </>
      )}

      {/* History Table */}
      <div className="card">
        <h3 style={{ marginBottom: 20 }}>📋 Vitals History</h3>
        {vitals.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>BP (Sys/Dia)</th>
                  <th>Heart Rate</th>
                  <th>Temp (°C)</th>
                  <th>SpO2 (%)</th>
                  <th>Blood Sugar</th>
                </tr>
              </thead>
              <tbody>
                {[...vitals].reverse().map(v => (
                  <tr key={v.id}>
                    <td style={{ fontSize: 13 }}>{new Date(v.recorded_at).toLocaleString()}</td>
                    <td style={{ fontWeight: 600 }}>{v.blood_pressure_systolic ? `${v.blood_pressure_systolic}/${v.blood_pressure_diastolic}` : '—'}</td>
                    <td>{v.heart_rate || '—'}</td>
                    <td>{v.temperature || '—'}</td>
                    <td>{v.oxygen_saturation || '—'}</td>
                    <td>{v.blood_sugar || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#6b7c93' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
            <p>No vitals recorded yet. Click "Record Vitals" to start tracking.</p>
          </div>
        )}
      </div>
    </div>
  );
}
