import React, { useEffect, useState } from 'react';
import { aiAssistantAPI, appointmentsAPI } from '../services/api';

const quickPrompts = [
  'Book a cardiology appointment',
  'Schedule a skin checkup',
  'Show my last appointment',
  'Book a general doctor visit'
];

export default function Assistant() {
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState([
    {
      sender: 'bot',
      text: 'Hi! I can help you book an appointment or show your last appointment details.'
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [lastAppointment, setLastAppointment] = useState(null);

  const loadLastAppointment = async () => {
    try {
      const res = await appointmentsAPI.getLast();
      setLastAppointment(res.data.appointment);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadLastAppointment();
  }, []);

  const sendMessage = async (text) => {
    const trimmed = (text || '').trim();
    if (!trimmed || loading) return;

    setChat(prev => [...prev, { sender: 'user', text: trimmed }]);
    setMessage('');
    setLoading(true);

    try {
      const res = await aiAssistantAPI.chat(trimmed);
      setChat(prev => [...prev, { sender: 'bot', text: res.data.reply }]);
      await loadLastAppointment();
    } catch (err) {
      setChat(prev => [...prev, { sender: 'bot', text: err.response?.data?.message || 'I could not process that request right now.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>🤖 AI Appointment Assistant</h1>
          <p>Book appointments and review your last visit using simple chat commands.</p>
        </div>
      </div>

      <div className="chat-shell">
        <div className="chat-card">
          <div className="chat-header">
            <strong>HealthAI Chat</strong>
            <span>Online</span>
          </div>

          <div className="chat-messages">
            {chat.map((item, index) => (
              <div key={index} className={`chat-bubble ${item.sender}`}>
                {item.text}
              </div>
            ))}
            {loading && <div className="chat-bubble bot">Thinking...</div>}
          </div>

          <div className="quick-actions">
            {quickPrompts.map((prompt) => (
              <button key={prompt} className="quick-chip" onClick={() => sendMessage(prompt)}>
                {prompt}
              </button>
            ))}
          </div>

          <div className="chat-input-row">
            <input
              className="chat-input"
              value={message}
              placeholder="Type: Book a cardiology appointment..."
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') sendMessage(message);
              }}
            />
            <button className="btn btn-primary" onClick={() => sendMessage(message)} disabled={loading}>
              Send
            </button>
          </div>
        </div>

        <div className="info-panel">
          <h3>📌 Last Appointment</h3>
          {lastAppointment ? (
            <div>
              <p><strong>Doctor:</strong> {lastAppointment.doctor_name}</p>
              <p><strong>Specialization:</strong> {lastAppointment.specialization || 'General Care'}</p>
              <p><strong>Date:</strong> {lastAppointment.appointment_date}</p>
              <p><strong>Time:</strong> {lastAppointment.appointment_time}</p>
              <p><strong>Status:</strong> {lastAppointment.status}</p>
            </div>
          ) : (
            <p className="muted">No appointment history yet.</p>
          )}

          <hr style={{ margin: '18px 0', border: 'none', borderTop: '1px solid #e2ecf4' }} />

          <h3>💡 Example prompts</h3>
          <ul>
            <li>Book a cardiology appointment</li>
            <li>Schedule a general doctor visit</li>
            <li>Show my last appointment</li>
            <li>Book a skin checkup</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
