import React, { useState, useEffect } from 'react';
import { profileAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    full_name: '', phone: '', blood_group: '', date_of_birth: '', gender: '',
    height_cm: '', weight_kg: '', allergies: '', existing_conditions: '',
    current_medications: '', emergency_contact: '', emergency_phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [bmi, setBmi] = useState(null);

  useEffect(() => {
    profileAPI.get().then(res => {
      const u = res.data.user;
      const p = res.data.profile;
      setForm({
        full_name: u.full_name || '',
        phone: u.phone || '',
        blood_group: u.blood_group || '',
        date_of_birth: u.date_of_birth?.split('T')[0] || '',
        gender: u.gender || '',
        height_cm: p.height_cm || '',
        weight_kg: p.weight_kg || '',
        allergies: p.allergies || '',
        existing_conditions: p.existing_conditions || '',
        current_medications: p.current_medications || '',
        emergency_contact: p.emergency_contact || '',
        emergency_phone: p.emergency_phone || '',
      });
      if (p.height_cm && p.weight_kg) {
        const h = p.height_cm / 100;
        setBmi((p.weight_kg / (h * h)).toFixed(1));
      }
    }).catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      await profileAPI.update(form);
      setSuccess('Profile updated successfully!');
      if (form.height_cm && form.weight_kg) {
        const h = form.height_cm / 100;
        setBmi((form.weight_kg / (h * h)).toFixed(1));
      }
    } catch (err) {
      setError('Failed to update profile.');
    } finally { setLoading(false); }
  };

  const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const bmiCategory = bmi ? (bmi < 18.5 ? { label: 'Underweight', color: '#3b82f6' } : bmi < 25 ? { label: 'Normal', color: '#22c55e' } : bmi < 30 ? { label: 'Overweight', color: '#f59e0b' } : { label: 'Obese', color: '#ef4444' }) : null;

  return (
    <div>
      <div className="page-header">
        <h1>👤 My Profile</h1>
        <p>Manage your personal health information</p>
      </div>

      {success && <div className="alert alert-success">✅ {success}</div>}
      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {/* Profile Header */}
      <div className="card" style={{ marginBottom: 24, background: 'linear-gradient(135deg, #1a2e44, #1a3a5c)', color: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, #00c6a7, #009e86)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 800 }}>
            {form.full_name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontSize: 22, color: '#fff' }}>{form.full_name}</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>{user?.email}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              {form.blood_group && <span style={{ fontSize: 12, background: 'rgba(239,68,68,0.2)', color: '#fca5a5', padding: '3px 10px', borderRadius: 20, fontWeight: 600 }}>🩸 {form.blood_group}</span>}
              {form.gender && <span style={{ fontSize: 12, background: 'rgba(0,198,167,0.2)', color: '#6ee7da', padding: '3px 10px', borderRadius: 20 }}>{form.gender}</span>}
              {bmi && <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 20, background: 'rgba(255,255,255,0.1)', color: '#fff' }}>BMI: {bmi} ({bmiCategory?.label})</span>}
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-2" style={{ alignItems: 'start', gap: 20 }}>
          {/* Personal Info */}
          <div className="card">
            <h3 style={{ marginBottom: 20 }}>👤 Personal Information</h3>
            <div className="form-group">
              <label>Full Name</label>
              <input className="form-control" value={form.full_name} onChange={e => f('full_name', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input className="form-control" placeholder="+1234567890" value={form.phone} onChange={e => f('phone', e.target.value)} />
            </div>
            <div className="grid grid-2" style={{ gap: '0 16px' }}>
              <div className="form-group">
                <label>Date of Birth</label>
                <input type="date" className="form-control" value={form.date_of_birth} onChange={e => f('date_of_birth', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Gender</label>
                <select className="form-control" value={form.gender} onChange={e => f('gender', e.target.value)}>
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Blood Group</label>
                <select className="form-control" value={form.blood_group} onChange={e => f('blood_group', e.target.value)}>
                  <option value="">Select</option>
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Height (cm)</label>
                <input type="number" className="form-control" placeholder="e.g., 175" value={form.height_cm} onChange={e => f('height_cm', e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>Weight (kg)</label>
              <input type="number" className="form-control" placeholder="e.g., 70" value={form.weight_kg} onChange={e => f('weight_kg', e.target.value)} />
            </div>
            {bmi && (
              <div style={{ padding: '12px 16px', background: bmiCategory.color + '15', borderRadius: 10, border: `1.5px solid ${bmiCategory.color}40` }}>
                <p style={{ fontSize: 13, color: '#6b7c93' }}>BMI Calculation</p>
                <p style={{ fontSize: 20, fontWeight: 800, color: bmiCategory.color }}>{bmi} — {bmiCategory.label}</p>
              </div>
            )}
          </div>

          {/* Medical Info */}
          <div className="card">
            <h3 style={{ marginBottom: 20 }}>🏥 Medical Information</h3>
            <div className="form-group">
              <label>Known Allergies</label>
              <textarea className="form-control" rows={2} placeholder="Penicillin, peanuts, latex..." value={form.allergies} onChange={e => f('allergies', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Existing Medical Conditions</label>
              <textarea className="form-control" rows={2} placeholder="Diabetes, hypertension, asthma..." value={form.existing_conditions} onChange={e => f('existing_conditions', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Current Medications</label>
              <textarea className="form-control" rows={2} placeholder="Metformin 500mg, Lisinopril 10mg..." value={form.current_medications} onChange={e => f('current_medications', e.target.value)} />
            </div>

            <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, paddingTop: 8, borderTop: '1px solid #e2ecf4' }}>🚨 Emergency Contact</h4>
            <div className="form-group">
              <label>Contact Name</label>
              <input className="form-control" placeholder="Jane Doe" value={form.emergency_contact} onChange={e => f('emergency_contact', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Contact Phone</label>
              <input className="form-control" placeholder="+1234567890" value={form.emergency_phone} onChange={e => f('emergency_phone', e.target.value)} />
            </div>
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px' }} disabled={loading}>
            {loading ? '⏳ Saving...' : '💾 Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
