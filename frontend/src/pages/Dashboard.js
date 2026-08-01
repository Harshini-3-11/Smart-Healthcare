import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const severityColor = { low: '#22c55e', medium: '#f59e0b', high: '#ef4444', critical: '#dc2626' };

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getStats()
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const stats = data?.stats || {};
  const vitals = data?.latest_vitals;
  const recentChecks = data?.recent_checks || [];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1a2e44' }}>
          {greeting}, {user?.full_name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: '#6b7c93', fontSize: 14, marginTop: 4 }}>
          Here's an overview of your health today — {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        {[
          { icon: '🔬', label: 'Symptom Checks', value: stats.total_checks || 0, color: '#e0faf5', iconBg: '#00c6a7', action: () => navigate('/symptoms') },
          { icon: '📅', label: 'Appointments', value: stats.total_appointments || 0, color: '#eff6ff', iconBg: '#3b82f6', action: () => navigate('/appointments') },
          { icon: '⏰', label: 'Upcoming Visits', value: stats.upcoming_appointments || 0, color: '#fef9c3', iconBg: '#f59e0b', action: () => navigate('/appointments') },
          { icon: '💊', label: 'Active Medications', value: stats.total_medications || 0, color: '#fce7f3', iconBg: '#ec4899', action: () => navigate('/medications') },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ cursor: 'pointer' }} onClick={s.action}>
            <div className="stat-icon" style={{ background: s.color }}>
              <span style={{ fontSize: 22 }}>{s.icon}</span>
            </div>
            <div className="stat-value" style={{ color: '#1a2e44' }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-2" style={{ marginBottom: 24 }}>
        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">
            <h3>⚡ Quick Actions</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { icon: '🔬', label: 'Check Symptoms Now', sub: 'AI-powered disease prediction', color: '#00c6a7', path: '/symptoms' },
              { icon: '❤️', label: 'Log Vitals', sub: 'Record blood pressure, heart rate', color: '#ef4444', path: '/vitals' },
              { icon: '📅', label: 'Book Appointment', sub: 'Schedule a doctor visit', color: '#3b82f6', path: '/appointments' },
              { icon: '💊', label: 'Add Medication', sub: 'Track your medications', color: '#ec4899', path: '/medications' },
            ].map(a => (
              <button key={a.label} onClick={() => navigate(a.path)}
                style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', borderRadius: 12, border: 'none', background: '#f8fafc', cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'background 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#f0f4f8'}
                onMouseLeave={e => e.currentTarget.style.background = '#f8fafc'}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: a.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                  {a.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#1a2e44' }}>{a.label}</div>
                  <div style={{ fontSize: 12, color: '#6b7c93' }}>{a.sub}</div>
                </div>
                <span style={{ marginLeft: 'auto', color: '#6b7c93' }}>›</span>
              </button>
            ))}
          </div>
        </div>

        {/* Latest Vitals */}
        <div className="card">
          <div className="card-header">
            <h3>❤️ Latest Vitals</h3>
            <button className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => navigate('/vitals')}>
              + Add Vitals
            </button>
          </div>
          {vitals ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { label: 'Blood Pressure', value: vitals.blood_pressure_systolic ? `${vitals.blood_pressure_systolic}/${vitals.blood_pressure_diastolic} mmHg` : '—', icon: '🩺', normal: vitals.blood_pressure_systolic < 120 },
                { label: 'Heart Rate', value: vitals.heart_rate ? `${vitals.heart_rate} bpm` : '—', icon: '💓', normal: vitals.heart_rate >= 60 && vitals.heart_rate <= 100 },
                { label: 'Temperature', value: vitals.temperature ? `${vitals.temperature}°C` : '—', icon: '🌡️', normal: vitals.temperature >= 36.1 && vitals.temperature <= 37.2 },
                { label: 'Oxygen Saturation', value: vitals.oxygen_saturation ? `${vitals.oxygen_saturation}%` : '—', icon: '💨', normal: vitals.oxygen_saturation >= 95 },
                { label: 'Blood Sugar', value: vitals.blood_sugar ? `${vitals.blood_sugar} mg/dL` : '—', icon: '🩸', normal: vitals.blood_sugar < 140 },
              ].map(v => (
                <div key={v.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 18 }}>{v.icon}</span>
                    <span style={{ fontSize: 14, color: '#6b7c93' }}>{v.label}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 700, fontSize: 14, color: '#1a2e44' }}>{v.value}</span>
                    {v.value !== '—' && (
                      <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 20, background: v.normal ? '#dcfce7' : '#fee2e2', color: v.normal ? '#15803d' : '#991b1b' }}>
                        {v.normal ? 'Normal' : 'Check'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              <p style={{ fontSize: 11, color: '#6b7c93', textAlign: 'right' }}>
                Recorded: {new Date(vitals.recorded_at).toLocaleString()}
              </p>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '30px 0', color: '#6b7c93' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
              <p style={{ fontSize: 14 }}>No vitals recorded yet</p>
              <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => navigate('/vitals')}>
                Record Vitals
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Recent Symptom Checks */}
      <div className="card">
        <div className="card-header">
          <h3>📋 Recent Symptom Checks</h3>
          <button className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => navigate('/symptoms')}>
            New Check
          </button>
        </div>
        {recentChecks.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Symptoms</th>
                <th>Predicted Disease</th>
                <th>Confidence</th>
                <th>Severity</th>
              </tr>
            </thead>
            <tbody>
              {recentChecks.map(check => (
                <tr key={check.id} style={{ cursor: 'pointer' }} onClick={() => navigate('/history')}>
                  <td style={{ fontSize: 13 }}>{new Date(check.created_at).toLocaleDateString()}</td>
                  <td style={{ maxWidth: 200 }}>
                    <span style={{ fontSize: 13, color: '#6b7c93', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {check.symptoms}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600, fontSize: 13 }}>{check.predicted_disease || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 60, height: 6, background: '#e2ecf4', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${check.confidence_score || 0}%`, height: '100%', background: '#00c6a7', borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 12, color: '#6b7c93' }}>{Math.round(check.confidence_score || 0)}%</span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${check.severity || 'low'}`}>
                      {check.severity || 'low'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#6b7c93' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔬</div>
            <p style={{ fontSize: 15, fontWeight: 600, color: '#1a2e44', marginBottom: 6 }}>No checks yet</p>
            <p style={{ fontSize: 13 }}>Use the symptom checker to get AI-powered disease predictions</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/symptoms')}>
              🔬 Check Symptoms Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
