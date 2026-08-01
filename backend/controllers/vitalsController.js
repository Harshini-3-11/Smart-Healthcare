const db = require('../config/db');

exports.addVitals = async (req, res) => {
  try {
    const { blood_pressure_systolic, blood_pressure_diastolic, heart_rate, temperature, oxygen_saturation, blood_sugar } = req.body;
    if (!blood_pressure_systolic && !heart_rate && !temperature && !oxygen_saturation && !blood_sugar) {
      return res.status(400).json({ success: false, message: 'Please provide at least one vital sign value' });
    }
    const [result] = await db.execute(
      `INSERT INTO vitals (user_id, blood_pressure_systolic, blood_pressure_diastolic, heart_rate, temperature, oxygen_saturation, blood_sugar)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, blood_pressure_systolic||null, blood_pressure_diastolic||null,
       heart_rate||null, temperature||null, oxygen_saturation||null, blood_sugar||null]
    );
    return res.status(201).json({ success: true, message: 'Vitals recorded successfully', id: result.insertId });
  } catch (err) {
    console.error('AddVitals error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to save vitals: ' + err.message });
  }
};

exports.getVitals = async (req, res) => {
  try {
    const [vitals] = await db.execute(
      'SELECT * FROM vitals WHERE user_id=? ORDER BY recorded_at DESC LIMIT 50', [req.user.id]
    );
    return res.json({ success: true, vitals });
  } catch (err) {
    console.error('GetVitals error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch vitals: ' + err.message });
  }
};

exports.getLatestVitals = async (req, res) => {
  try {
    const [vitals] = await db.execute(
      'SELECT * FROM vitals WHERE user_id=? ORDER BY recorded_at DESC LIMIT 1', [req.user.id]
    );
    return res.json({ success: true, vitals: vitals[0] || null });
  } catch (err) {
    console.error('GetLatestVitals error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch vitals: ' + err.message });
  }
};
