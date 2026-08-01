import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 56, marginBottom: 24 }}>🏥</div>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#fff', marginBottom: 16, fontFamily: 'Sora, sans-serif' }}>
            AI-Powered<br />Healthcare Assistant
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 16, lineHeight: 1.7, maxWidth: 400 }}>
            Predict diseases from symptoms using advanced AI, monitor vitals, manage appointments and medications — all in one intelligent platform.
          </p>

          <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {['🔬 AI Symptom Analysis & Disease Prediction', '❤️ Real-time Vitals Monitoring', '📅 Smart Appointment Management', '💊 Medication Tracking'].map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00c6a7', flexShrink: 0 }} />
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>👋</div>
          <h2>Welcome Back</h2>
          <p>Sign in to your healthcare account</p>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="your@email.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px', marginTop: 8 }} disabled={loading}>
            {loading ? '⏳ Signing in...' : '🔐 Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: '#6b7c93' }}>
          Don't have an account?{' '}
          <Link to="/register" className="auth-link">Create account</Link>
        </p>

        <div style={{ marginTop: 24, padding: '14px 16px', background: '#f0f4f8', borderRadius: 10, fontSize: 13, color: '#6b7c93' }}>
          <strong>Demo credentials:</strong><br />
          Email: demo@healthcare.com &nbsp;|&nbsp; Password: demo123
        </div>
      </div>
    </div>
  );
}
