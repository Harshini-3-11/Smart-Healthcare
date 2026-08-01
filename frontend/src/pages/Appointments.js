import React, { useState, useEffect } from 'react';
import { appointmentsAPI } from '../services/api';

const specializations = ['General Practitioner', 'Cardiologist', 'Neurologist', 'Endocrinologist', 'Gastroenterologist', 'Pulmonologist', 'Dermatologist', 'Orthopedist', 'Psychiatrist', 'Allergist', 'Urologist', 'General Surgeon', 'Pediatrician', 'Gynecologist', 'Ophthalmologist'];

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ doctor_name: '', specialization: '', appointment_date: '', appointment_time: '', notes: '' });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const fetchAppointments = async () => {
    try {
      const res = await appointmentsAPI.getAll();
      setAppointments(res.data.appointments);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      await appointmentsAPI.create(form);
      setSuccess('Appointment scheduled!');
      setForm({ doctor_name: '', specialization: '', appointment_date: '', appointment_time: '', notes: '' });
      setShowForm(false);
      fetchAppointments();
    } catch (err) {
      setError('Failed to schedule appointment.');
    } finally { setLoading(false); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await appointmentsAPI.update(id, { status });
      fetchAppointments();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this appointment?')) return;
    try {
      await appointmentsAPI.delete(id);
      fetchAppointments();
    } catch (err) { console.error(err); }
  };

  const upcoming = appointments.filter(a => a.status === 'scheduled' && new Date(a.appointment_date) >= new Date());
  const past = appointments.filter(a => a.status !== 'scheduled' || new Date(a.appointment_date) < new Date());

  const statusColor = { scheduled: '#22c55e', completed: '#6b7c93', cancelled: '#ef4444' };
  const statusBg = { scheduled: '#dcfce7', completed: '#f0f4f8', cancelled: '#fee2e2' };

  const AppCard = ({ appt }) => (
    <div style={{ background: '#f8fafc', borderRadius: 12, padding: '16px 20px', border: '1px solid #e2ecf4', marginBottom: 12 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: '#e0faf5', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#009e86' }}>
              {new Date(appt.appointment_date).toLocaleString('en', { month: 'short' }).toUpperCase()}
            </span>
            <span style={{ fontSize: 18, fontWeight: 800, color: '#009e86', lineHeight: 1 }}>
              {new Date(appt.appointment_date).getDate()}
            </span>
          </div>
          <div>
            <h4 style={{ fontSize: 15, fontWeight: 700 }}>Dr. {appt.doctor_name}</h4>
            <p style={{ fontSize: 13, color: '#6b7c93' }}>{appt.specialization}</p>
            <p style={{ fontSize: 12, color: '#6b7c93', marginTop: 4 }}>
              🕐 {appt.appointment_time} &nbsp;|&nbsp; 📅 {new Date(appt.appointment_date).toLocaleDateString('en', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            {appt.notes && <p style={{ fontSize: 12, color: '#6b7c93', marginTop: 4 }}>📝 {appt.notes}</p>}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 20, fontWeight: 600, background: statusBg[appt.status], color: statusColor[appt.status] }}>
            {appt.status}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            {appt.status === 'scheduled' && (
              <button className="btn btn-secondary" style={{ fontSize: 11, padding: '4px 10px' }} onClick={() => handleStatusChange(appt.id, 'completed')}>
                ✓ Done
              </button>
            )}
            <button className="btn btn-danger" style={{ fontSize: 11, padding: '4px 10px' }} onClick={() => handleDelete(appt.id)}>
              🗑
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1>📅 Appointments</h1>
          <p>Manage and schedule your doctor appointments</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Schedule Appointment'}
        </button>
      </div>

      {success && <div className="alert alert-success">✅ {success}</div>}
      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 20 }}>📝 Schedule New Appointment</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-2" style={{ gap: '0 16px' }}>
              <div className="form-group">
                <label>Doctor Name *</label>
                <input className="form-control" placeholder="Dr. John Smith" value={form.doctor_name} onChange={e => setForm({ ...form, doctor_name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Specialization</label>
                <select className="form-control" value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })}>
                  <option value="">Select specialization</option>
                  {specializations.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Date *</label>
                <input type="date" className="form-control" min={new Date().toISOString().split('T')[0]} value={form.appointment_date} onChange={e => setForm({ ...form, appointment_date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Time *</label>
                <input type="time" className="form-control" value={form.appointment_time} onChange={e => setForm({ ...form, appointment_time: e.target.value })} required />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Notes</label>
                <textarea className="form-control" rows={2} placeholder="Reason for visit, questions to ask..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Scheduling...' : '📅 Schedule Appointment'}
            </button>
          </form>
        </div>
      )}

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div>
          <h3 style={{ marginBottom: 16, fontSize: 16 }}>📌 Upcoming ({upcoming.length})</h3>
          {upcoming.length > 0 ? upcoming.map(a => <AppCard key={a.id} appt={a} />) : (
            <div className="card" style={{ textAlign: 'center', padding: '30px', color: '#6b7c93' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>📅</div>
              <p>No upcoming appointments</p>
            </div>
          )}
        </div>
        <div>
          <h3 style={{ marginBottom: 16, fontSize: 16 }}>📁 Past ({past.length})</h3>
          {past.length > 0 ? past.map(a => <AppCard key={a.id} appt={a} />) : (
            <div className="card" style={{ textAlign: 'center', padding: '30px', color: '#6b7c93' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>📂</div>
              <p>No past appointments</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
