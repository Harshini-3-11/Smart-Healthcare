import React, { useState } from 'react';
import { predictionAPI } from '../services/api';

const commonSymptoms = [
  'Fever', 'Headache', 'Fatigue', 'Cough', 'Sore Throat', 'Nausea',
  'Vomiting', 'Diarrhea', 'Chest Pain', 'Shortness of Breath',
  'Dizziness', 'Body Aches', 'Loss of Appetite', 'Runny Nose',
  'Sneezing', 'Abdominal Pain', 'Back Pain', 'Insomnia', 'Weight Loss',
  'Frequent Urination', 'Blurred Vision', 'Palpitations', 'Sweating', 'Chills'
];

const severityMeta = {
  low: { color: '#22c55e', bg: '#dcfce7', label: 'Low Risk', icon: '✅', msg: 'Monitor symptoms and rest at home. See a doctor if symptoms worsen.' },
  medium: { color: '#f59e0b', bg: '#fef9c3', label: 'Moderate Risk', icon: '⚠️', msg: 'Consider consulting a doctor soon for proper diagnosis and treatment.' },
  high: { color: '#ef4444', bg: '#fee2e2', label: 'High Risk', icon: '🚨', msg: 'Please consult a doctor as soon as possible.' },
  critical: { color: '#dc2626', bg: '#fef2f2', label: 'Critical', icon: '🆘', msg: 'SEEK EMERGENCY MEDICAL CARE IMMEDIATELY!' },
};

export default function SymptomChecker() {
  const [form, setForm] = useState({ symptoms: '', age: '', gender: '', additional_notes: '' });
  const [selected, setSelected] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleSymptom = (s) => {
    const next = selected.includes(s) ? selected.filter(x => x !== s) : [...selected, s];
    setSelected(next);
    setForm(prev => ({ ...prev, symptoms: next.join(', ') }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.symptoms.trim()) return setError('Please enter or select at least one symptom.');
    setError('');
    setLoading(true);
    setResult(null);
    try {
      const res = await predictionAPI.checkSymptoms(form);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({ symptoms: '', age: '', gender: '', additional_notes: '' });
    setSelected([]);
    setResult(null);
    setError('');
  };

  return (
    <div>
      <div className="page-header">
        <h1>🔬 AI Symptom Checker</h1>
        <p>Enter your symptoms to get an AI-powered disease prediction and health recommendations</p>
      </div>

      {!result ? (
        <div className="grid grid-2" style={{ alignItems: 'start' }}>
          {/* Form */}
          <div className="card">
            <h3 style={{ marginBottom: 20, fontSize: 16 }}>📝 Describe Your Symptoms</h3>
            {error && <div className="alert alert-error">⚠️ {error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Quick Select Common Symptoms</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                  {commonSymptoms.map(s => (
                    <button key={s} type="button" onClick={() => toggleSymptom(s)}
                      style={{
                        padding: '5px 12px', borderRadius: 20, fontSize: 12, cursor: 'pointer',
                        border: selected.includes(s) ? '2px solid #00c6a7' : '1.5px solid #e2ecf4',
                        background: selected.includes(s) ? '#e0faf5' : '#fff',
                        color: selected.includes(s) ? '#00c6a7' : '#6b7c93',
                        fontWeight: selected.includes(s) ? 600 : 400,
                        transition: 'all 0.15s'
                      }}>
                      {selected.includes(s) ? '✓ ' : ''}{s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Describe Your Symptoms * <span style={{ color: '#6b7c93', fontWeight: 400 }}>(or type freely)</span></label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="e.g., high fever, severe headache, body aches, fatigue for 2 days..."
                  value={form.symptoms}
                  onChange={e => setForm({ ...form, symptoms: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-2" style={{ gap: '0 16px' }}>
                <div className="form-group">
                  <label>Your Age</label>
                  <input type="number" className="form-control" placeholder="e.g., 35" min="1" max="120"
                    value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select className="form-control" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Additional Notes</label>
                <textarea className="form-control" rows={2}
                  placeholder="Duration, medical history, medications you're taking..."
                  value={form.additional_notes}
                  onChange={e => setForm({ ...form, additional_notes: e.target.value })} />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px' }} disabled={loading}>
                {loading ? <><span className="pulse">⏳</span> Analyzing with AI...</> : '🤖 Analyze Symptoms'}
              </button>
            </form>
          </div>

          {/* Info Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card" style={{ background: 'linear-gradient(135deg, #1a2e44, #1a3a5c)', color: '#fff' }}>
              <h3 style={{ marginBottom: 12, color: '#fff' }}>🤖 How AI Analysis Works</h3>
              {['Enter your symptoms in detail', 'Our AI matches symptoms to disease patterns', 'Get confidence-scored predictions', 'Receive specialist recommendations'].map((s, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 10, alignItems: 'flex-start' }}>
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#00c6a7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0, marginTop: 1 }}>
                    {i + 1}
                  </div>
                  <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 }}>{s}</p>
                </div>
              ))}
            </div>

            <div className="alert alert-warning">
              <span style={{ fontSize: 20 }}>⚠️</span>
              <div>
                <strong>Medical Disclaimer</strong><br />
                <span style={{ fontSize: 12 }}>This AI tool is for informational purposes only and does NOT replace professional medical advice. Always consult a qualified healthcare provider for diagnosis and treatment.</span>
              </div>
            </div>

            <div className="card">
              <h3 style={{ marginBottom: 12, fontSize: 15 }}>📊 Severity Levels</h3>
              {Object.entries(severityMeta).map(([k, v]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <span style={{ fontSize: 18 }}>{v.icon}</span>
                  <div>
                    <span className={`badge badge-${k}`}>{v.label}</span>
                    <p style={{ fontSize: 12, color: '#6b7c93', marginTop: 2 }}>{v.msg}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div>
          {/* Result Header */}
          {(() => {
            const meta = severityMeta[result.severity] || severityMeta.low;
            return (
              <div style={{ background: meta.bg, border: `2px solid ${meta.color}`, borderRadius: 16, padding: '20px 24px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ fontSize: 40 }}>{meta.icon}</span>
                <div>
                  <h2 style={{ fontSize: 20, color: meta.color, fontFamily: 'Sora, sans-serif' }}>
                    {meta.label} — {result.top_prediction?.disease || 'Analysis Complete'}
                  </h2>
                  <p style={{ fontSize: 14, marginTop: 4, color: '#374151' }}>{meta.msg}</p>
                </div>
                <button className="btn btn-outline" style={{ marginLeft: 'auto' }} onClick={handleReset}>
                  🔄 New Check
                </button>
              </div>
            );
          })()}

          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            {/* Predictions */}
            <div className="card">
              <h3 style={{ marginBottom: 20 }}>🏥 Disease Predictions</h3>
              {result.predictions?.map((pred, i) => (
                <div key={i} style={{ marginBottom: 20, padding: '16px', background: i === 0 ? '#f0fdf4' : '#f8fafc', borderRadius: 12, border: i === 0 ? '2px solid #86efac' : '1px solid #e2ecf4' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {i === 0 && <span style={{ fontSize: 12, background: '#22c55e', color: '#fff', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>TOP MATCH</span>}
                      <h4 style={{ fontSize: 15, fontWeight: 700 }}>{pred.disease}</h4>
                    </div>
                    <span style={{ fontSize: 16, fontWeight: 800, color: pred.probability > 60 ? '#ef4444' : pred.probability > 30 ? '#f59e0b' : '#22c55e' }}>
                      {pred.probability}%
                    </span>
                  </div>
                  <div className="severity-bar">
                    <div className="severity-fill" style={{ width: `${pred.probability}%`, background: pred.probability > 60 ? '#ef4444' : pred.probability > 30 ? '#f59e0b' : '#22c55e' }} />
                  </div>
                  <p style={{ fontSize: 13, color: '#6b7c93', marginTop: 8 }}>{pred.description}</p>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                    <span className={`badge badge-${pred.severity}`}>{pred.severity} severity</span>
                    <span style={{ fontSize: 12, color: '#6b7c93', background: '#f0f4f8', padding: '3px 10px', borderRadius: 20 }}>
                      👨‍⚕️ {pred.specialist}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Recommendation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card" style={{ background: 'linear-gradient(135deg, #1a2e44, #1a3a5c)', color: '#fff' }}>
                <h3 style={{ marginBottom: 14, color: '#fff' }}>💡 AI Recommendation</h3>
                <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 15, lineHeight: 1.7 }}>
                  {result.recommendation}
                </p>

                {result.top_prediction && (
                  <div style={{ marginTop: 20, padding: '14px', background: 'rgba(0,198,167,0.15)', borderRadius: 10 }}>
                    <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 4 }}>Recommended Specialist</p>
                    <p style={{ fontSize: 16, fontWeight: 700, color: '#00c6a7' }}>
                      👨‍⚕️ {result.top_prediction.specialist}
                    </p>
                  </div>
                )}
              </div>

              <div className="card">
                <h3 style={{ marginBottom: 16, fontSize: 15 }}>📋 Your Submitted Symptoms</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {form.symptoms.split(',').map((s, i) => (
                    <span key={i} style={{ padding: '5px 12px', background: '#e0faf5', color: '#009e86', borderRadius: 20, fontSize: 13, fontWeight: 500 }}>
                      {s.trim()}
                    </span>
                  ))}
                </div>
                {form.age && <p style={{ fontSize: 13, color: '#6b7c93', marginTop: 12 }}>Age: {form.age} | Gender: {form.gender || 'Not specified'}</p>}
              </div>

              <div className="alert alert-warning">
                <span>⚠️</span>
                <span style={{ fontSize: 13 }}>This is an AI prediction, not a medical diagnosis. Please consult a qualified doctor for proper diagnosis and treatment.</span>
              </div>

              <button className="btn btn-primary" style={{ justifyContent: 'center', padding: '12px' }} onClick={handleReset}>
                🔬 Analyze New Symptoms
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
