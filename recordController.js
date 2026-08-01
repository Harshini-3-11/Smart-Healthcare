const db = require('../config/db');

exports.createRecord = async (req, res) => {
  try {
    const { blood_pressure, blood_sugar, cholesterol, bmi, heart_rate, temperature, oxygen_saturation, weight, height, symptoms, diagnosis, doctor_notes } = req.body;
    const [result] = await db.execute(
      `INSERT INTO patient_records (user_id, blood_pressure, blood_sugar, cholesterol, bmi, heart_rate, temperature, oxygen_saturation, weight, height, symptoms, diagnosis, doctor_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, blood_pressure||null, blood_sugar||null, cholesterol||null, bmi||null, heart_rate||null, temperature||null, oxygen_saturation||null, weight||null, height||null, symptoms||null, diagnosis||null, doctor_notes||null]
    );
    res.status(201).json({ message: 'Record created successfully', id: result.insertId });
  } catch (err) {
    console.error('CreateRecord error:', err.message);
    res.status(500).json({ message: 'Failed to create record: ' + err.message });
  }
};

exports.getRecords = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM patient_records WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch records: ' + err.message });
  }
};

exports.getRecord = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM patient_records WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Record not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch record: ' + err.message });
  }
};

exports.deleteRecord = async (req, res) => {
  try {
    await db.execute('DELETE FROM patient_records WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({ message: 'Record deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete record: ' + err.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const uid = req.user.id;
    const [[{ totalRecords }]] = await db.execute('SELECT COUNT(*) as totalRecords FROM patient_records WHERE user_id=?', [uid]);
    const [[{ totalPredictions }]] = await db.execute('SELECT COUNT(*) as totalPredictions FROM disease_predictions WHERE user_id=?', [uid]);
    const [[{ totalAppointments }]] = await db.execute('SELECT COUNT(*) as totalAppointments FROM appointments WHERE patient_id=?', [uid]);
    const [[{ totalMedications }]] = await db.execute('SELECT COUNT(*) as totalMedications FROM medications WHERE user_id=? AND is_active=1', [uid]);
    const [recentRecords] = await db.execute('SELECT * FROM patient_records WHERE user_id=? ORDER BY created_at DESC LIMIT 7', [uid]);
    const [recentPredictions] = await db.execute('SELECT * FROM disease_predictions WHERE user_id=? ORDER BY created_at DESC LIMIT 5', [uid]);
    const [upcomingAppointments] = await db.execute("SELECT * FROM appointments WHERE patient_id=? AND status IN ('pending','confirmed') ORDER BY appointment_date ASC LIMIT 3", [uid]);
    const [tips] = await db.execute('SELECT * FROM health_tips ORDER BY RAND() LIMIT 3');

    res.json({ stats: { totalRecords, totalPredictions, totalAppointments, totalMedications }, recentRecords, recentPredictions, upcomingAppointments, tips });
  } catch (err) {
    console.error('Dashboard error:', err.message);
    res.status(500).json({ message: 'Failed to fetch dashboard: ' + err.message });
  }
};
