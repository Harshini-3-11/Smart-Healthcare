import React, { useState, useEffect } from 'react';
import { predictionAPI } from '../services/api';

export default function History() {
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    predictionAPI.getHistory()
      .then(res => setHistory(res.data.history))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const viewDetail = async (check) => {
    setSelected(check);
    try {
      const res = await predictionAPI.getById(check.id);
      setDetail(res.data);
    } catch (err) { console.error(err); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>📋 Check History</h1>
        <p>Review all your past AI symptom checks and disease predictions</p>
      </div>

      {history.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🔬</div>
          <h3 style={{ marginBottom: 8 }}>No checks yet</h3>
          <p style={{ color: '#6b7c93' }}>Use the Symptom Checker to get your first AI-powered disease prediction</p>
        </div>
      ) : (
        <div className="grid grid-2" style={{ alignItems: 'start' }}>
          {/* List */}
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {history.map(check => (
                <div key={check.id} className="card" style={{ cursor: 'pointer', border: selected?.id === check.id ? '2px solid #00c6a7' : '1px solid #e2ecf4', transition: 'all 0.2s' }} onClick={() => viewDetail(check)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <span className={`badge badge-${check.severity || 'low'}`}>{check.severity || 'low'}</span>
                        <span style={{ fontSize: 12, color: '#6b7c93' }}>{new Date(check.created_at).toLocaleString()}</span>
                      </div>
                      <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
                        {check.predicted_disease || 'No match found'}
                      </h4>
                      <p style={{ fontSize: 13, color: '#6b7c93', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        Symptoms: {check.symptoms}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right', marginLeft: 16 }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: check.confidence_score > 60 ? '#ef4444' : '#f59e0b', fontFamily: 'Sora, sans-serif' }}>
                        {Math.round(check.confidence_score || 0)}%
                      </div>
                      <div style={{ fontSize: 11, color: '#6b7c93' }}>confidence</div>
                    </div>
                  </div>
                  <div className="severity-bar" style={{ marginTop: 8 }}>
                    <div className="severity-fill" style={{ width: `${check.confidence_score || 0}%`, background: '#00c6a7' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Detail */}
          <div>
            {detail ? (
              <div className="card" style={{ position: 'sticky', top: 24 }}>
                <h3 style={{ marginBottom: 4 }}>📊 Detailed Results</h3>
                <p style={{ fontSize: 12, color: '#6b7c93', marginBottom: 20 }}>
                  {new Date(detail.check.created_at).toLocaleString()}
                </p>

                <div style={{ background: '#f8fafc', borderRadius: 10, padding: '14px 16px', marginBottom: 16 }}>
                  <p style={{ fontSize: 12, color: '#6b7c93', marginBottom: 4 }}>Symptoms Reported</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {detail.check.symptoms.split(',').map((s, i) => (
                      <span key={i} style={{ padding: '3px 10px', background: '#e0faf5', color: '#009e86', borderRadius: 20, fontSize: 12 }}>{s.trim()}</span>
                    ))}
                  </div>
                </div>

                <h4 style={{ fontSize: 14, marginBottom: 12 }}>Disease Predictions</h4>
                {detail.predictions?.map((pred, i) => (
                  <div key={i} style={{ marginBottom: 14, padding: '14px', background: i === 0 ? '#f0fdf4' : '#f8fafc', borderRadius: 10, border: i === 0 ? '1.5px solid #86efac' : '1px solid #e2ecf4' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <div>
                        {i === 0 && <span style={{ fontSize: 10, background: '#22c55e', color: '#fff', padding: '1px 7px', borderRadius: 20, fontWeight: 600, marginRight: 6 }}>TOP</span>}
                        <strong style={{ fontSize: 14 }}>{pred.disease_name}</strong>
                      </div>
                      <span style={{ fontWeight: 800, color: pred.probability > 60 ? '#ef4444' : '#f59e0b' }}>{pred.probability}%</span>
                    </div>
                    <div className="severity-bar">
                      <div className="severity-fill" style={{ width: `${pred.probability}%`, background: pred.probability > 60 ? '#ef4444' : '#f59e0b' }} />
                    </div>
                    <p style={{ fontSize: 12, color: '#6b7c93', marginTop: 6 }}>{pred.description}</p>
                    <p style={{ fontSize: 12, color: '#3b82f6', marginTop: 4 }}>👨‍⚕️ {pred.specialist_to_consult}</p>
                  </div>
                ))}

                <div style={{ background: '#f0f4f8', borderRadius: 10, padding: '12px 14px', marginTop: 8 }}>
                  <p style={{ fontSize: 12, color: '#6b7c93', marginBottom: 4 }}>AI Recommendation</p>
                  <p style={{ fontSize: 13, color: '#1a2e44' }}>{detail.check.recommendation}</p>
                </div>
              </div>
            ) : (
              <div className="card" style={{ textAlign: 'center', padding: '40px', color: '#6b7c93', position: 'sticky', top: 24 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>👆</div>
                <p>Select a check from the list to view details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
