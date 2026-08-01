const db = require('../config/db');

exports.createAppointment = async (req, res) => {
  try {
    const { doctor_name, specialization, appointment_date, appointment_time, notes } = req.body;
    if (!doctor_name || !appointment_date || !appointment_time) {
      return res.status(400).json({ success: false, message: 'Doctor name, date, and time are required' });
    }
    const [result] = await db.execute(
      'INSERT INTO appointments (user_id,doctor_name,specialization,appointment_date,appointment_time,notes) VALUES (?,?,?,?,?,?)',
      [req.user.id, doctor_name, specialization||null, appointment_date, appointment_time, notes||null]
    );
    return res.status(201).json({ success: true, message: 'Appointment scheduled successfully', id: result.insertId });
  } catch (err) {
    console.error('CreateAppt error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to create appointment: ' + err.message });
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const [appointments] = await db.execute(
      'SELECT * FROM appointments WHERE user_id=? ORDER BY appointment_date ASC, appointment_time ASC', [req.user.id]
    );
    return res.json({ success: true, appointments });
  } catch (err) {
    console.error('GetAppts error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch appointments: ' + err.message });
  }
};

exports.getLastAppointment = async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM appointments WHERE user_id=? ORDER BY appointment_date DESC, appointment_time DESC LIMIT 1',
      [req.user.id]
    );

    if (!rows.length) {
      return res.json({ success: true, appointment: null, message: 'You have no previous appointments yet.' });
    }

    return res.json({ success: true, appointment: rows[0], message: 'Latest appointment found.' });
  } catch (err) {
    console.error('GetLastAppt error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch last appointment: ' + err.message });
  }
};

exports.updateAppointment = async (req, res) => {
  try {
    const { status, notes } = req.body;
    await db.execute(
      'UPDATE appointments SET status=?, notes=? WHERE id=? AND user_id=?',
      [status, notes||null, req.params.id, req.user.id]
    );
    return res.json({ success: true, message: 'Appointment updated' });
  } catch (err) {
    console.error('UpdateAppt error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to update appointment: ' + err.message });
  }
};

exports.deleteAppointment = async (req, res) => {
  try {
    await db.execute('DELETE FROM appointments WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    return res.json({ success: true, message: 'Appointment deleted' });
  } catch (err) {
    console.error('DeleteAppt error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to delete appointment: ' + err.message });
  }
};
