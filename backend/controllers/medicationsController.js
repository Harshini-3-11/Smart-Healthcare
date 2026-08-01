const db = require('../config/db');

exports.getMedications = async (req, res) => {
  try {
    const [meds] = await db.execute('SELECT * FROM medications WHERE user_id=? ORDER BY created_at DESC', [req.user.id]);
    return res.json({ success: true, medications: meds });
  } catch (err) {
    console.error('GetMeds error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch medications: ' + err.message });
  }
};

exports.addMedication = async (req, res) => {
  try {
    const { name, dosage, frequency, start_date, end_date, prescribed_by, notes } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Medication name is required' });
    const [result] = await db.execute(
      'INSERT INTO medications (user_id,name,dosage,frequency,start_date,end_date,prescribed_by,notes) VALUES (?,?,?,?,?,?,?,?)',
      [req.user.id, name, dosage||null, frequency||null, start_date||null, end_date||null, prescribed_by||null, notes||null]
    );
    return res.status(201).json({ success: true, message: 'Medication added', id: result.insertId });
  } catch (err) {
    console.error('AddMed error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to add medication: ' + err.message });
  }
};

exports.deleteMedication = async (req, res) => {
  try {
    await db.execute('DELETE FROM medications WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    return res.json({ success: true, message: 'Medication deleted' });
  } catch (err) {
    console.error('DeleteMed error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to delete medication: ' + err.message });
  }
};
