const db = require('../config/db');

exports.createAppointment = async (req, res) => {
  try {
    const { doctor_id, doctor_name, specialization, appointment_date, reason } = req.body;
    if (!appointment_date) return res.status(400).json({ message: 'Appointment date is required.' });
    const [result] = await db.execute(
      'INSERT INTO appointments (patient_id, doctor_id, doctor_name, specialization, appointment_date, reason) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, doctor_id || null, doctor_name || null, specialization || null, appointment_date, reason || null]
    );
    res.status(201).json({ message: 'Appointment booked successfully', id: result.insertId });
  } catch (err) {
    console.error('CreateAppt error:', err.message);
    res.status(500).json({ message: 'Failed to book appointment: ' + err.message });
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM appointments WHERE patient_id = ? ORDER BY appointment_date DESC', [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch appointments: ' + err.message });
  }
};

exports.updateAppointment = async (req, res) => {
  try {
    const { status, notes } = req.body;
    await db.execute('UPDATE appointments SET status=?, notes=? WHERE id=? AND patient_id=?', [status, notes || null, req.params.id, req.user.id]);
    res.json({ message: 'Appointment updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update appointment: ' + err.message });
  }
};

exports.deleteAppointment = async (req, res) => {
  try {
    await db.execute('DELETE FROM appointments WHERE id=? AND patient_id=?', [req.params.id, req.user.id]);
    res.json({ message: 'Appointment cancelled.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to cancel appointment: ' + err.message });
  }
};
