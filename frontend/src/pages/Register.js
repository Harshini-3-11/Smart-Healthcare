import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({
    full_name: '', email: '', password: '', confirm_password: '',
    date_of_birth: '', gender: '', phone: '', blood_group: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm_password) {
      return setError('Passwords do not match');
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }
    setLoading(true);
    try {
      const { confirm_password, ...data } = form;
      await register(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 56, marginBottom: 24 }}>🏥</div>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#fff', marginBottom: 16, fontFamily: 'Sora, sans-serif' }}>
            Your Personal<br />Health Guardian
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 16, lineHeight: 1.7, maxWidth: 400 }}>
            Join thousands of users who trust HealthAI for intelligent disease prediction, health monitoring, and personalized care management.
          </p>
          <div style={{ marginTop: 48, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { label: '12+', sub: 'Diseases Detected' },
              { label: 'AI', sub: 'Powered Analysis' },
              { label: '24/7', sub: 'Health Monitoring' },
              { label: '100%', sub: 'Data Privacy' },
            ].map(s => (
              <div key={s.label} style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: '16px 20px' }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#00c6a7', fontFamily: 'Sora, sans-serif' }}>{s.label}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right" style={{ overflowY: 'auto' }}>
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>✨</div>
          <h2>Create Account</h2>
          <p>Start your health journey today</p>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-2" style={{ gap: '0 16px' }}>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Full Name *</label>
              <input className="form-control" placeholder="John Doe" value={form.full_name} onChange={e => f('full_name', e.target.value)} required />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Email Address *</label>
              <input type="email" className="form-control" placeholder="john@example.com" value={form.email} onChange={e => f('email', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Password *</label>
              <input type="password" className="form-control" placeholder="Min. 6 chars" value={form.password} onChange={e => f('password', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Confirm Password *</label>
              <input type="password" className="form-control" placeholder="Repeat password" value={form.confirm_password} onChange={e => f('confirm_password', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input type="date" className="form-control" value={form.date_of_birth} onChange={e => f('date_of_birth', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select className="form-control" value={form.gender} onChange={e => f('gender', e.target.value)}>
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input className="form-control" placeholder="+1234567890" value={form.phone} onChange={e => f('phone', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Blood Group</label>
              <select className="form-control" value={form.blood_group} onChange={e => f('blood_group', e.target.value)}>
                <option value="">Select</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px' }} disabled={loading}>
            {loading ? '⏳ Creating account...' : '🚀 Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#6b7c93' }}>
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
