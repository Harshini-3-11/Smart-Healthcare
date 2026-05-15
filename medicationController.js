const db = require('../config/db');

exports.getMedications = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM medications WHERE user_id=? ORDER BY created_at DESC', [req.user.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch medications: ' + err.message });
  }
};

exports.addMedication = async (req, res) => {
  try {
    const { name, dosage, frequency, start_date, end_date, prescribed_by, notes } = req.body;
    if (!name) return res.status(400).json({ message: 'Medication name is required.' });
    const [result] = await db.execute(
      'INSERT INTO medications (user_id, name, dosage, frequency, start_date, end_date, prescribed_by, notes) VALUES (?,?,?,?,?,?,?,?)',
      [req.user.id, name, dosage||null, frequency||null, start_date||null, end_date||null, prescribed_by||null, notes||null]
    );
    res.status(201).json({ message: 'Medication added', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add medication: ' + err.message });
  }
};

exports.deleteMedication = async (req, res) => {
  try {
    await db.execute('DELETE FROM medications WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({ message: 'Medication deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete medication: ' + err.message });
  }
};
