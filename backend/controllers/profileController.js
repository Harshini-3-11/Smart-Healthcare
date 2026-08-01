const db = require('../config/db');

exports.getProfile = async (req, res) => {
  try {
    const [users] = await db.execute(
      'SELECT id, full_name, email, date_of_birth, gender, phone, blood_group FROM users WHERE id = ?',
      [req.user.id]
    );
    if (users.length === 0) return res.status(404).json({ success: false, message: 'User not found' });
    const [profiles] = await db.execute('SELECT * FROM patient_profiles WHERE user_id = ?', [req.user.id]);
    return res.json({ success: true, user: users[0], profile: profiles[0] || {} });
  } catch (err) {
    console.error('GetProfile error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch profile: ' + err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { full_name, phone, blood_group, date_of_birth, gender,
            height_cm, weight_kg, allergies, existing_conditions,
            current_medications, emergency_contact, emergency_phone } = req.body;

    await db.execute(
      'UPDATE users SET full_name=?, phone=?, blood_group=?, date_of_birth=?, gender=? WHERE id=?',
      [full_name, phone || null, blood_group || null, date_of_birth || null, gender || null, req.user.id]
    );

    const [existing] = await db.execute('SELECT id FROM patient_profiles WHERE user_id=?', [req.user.id]);
    if (existing.length > 0) {
      await db.execute(
        `UPDATE patient_profiles SET height_cm=?,weight_kg=?,allergies=?,existing_conditions=?,
         current_medications=?,emergency_contact=?,emergency_phone=? WHERE user_id=?`,
        [height_cm||null, weight_kg||null, allergies||null, existing_conditions||null,
         current_medications||null, emergency_contact||null, emergency_phone||null, req.user.id]
      );
    } else {
      await db.execute(
        `INSERT INTO patient_profiles (user_id,height_cm,weight_kg,allergies,existing_conditions,
         current_medications,emergency_contact,emergency_phone) VALUES (?,?,?,?,?,?,?,?)`,
        [req.user.id, height_cm||null, weight_kg||null, allergies||null, existing_conditions||null,
         current_medications||null, emergency_contact||null, emergency_phone||null]
      );
    }
    return res.json({ success: true, message: 'Profile updated successfully' });
  } catch (err) {
    console.error('UpdateProfile error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to update profile: ' + err.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const uid = req.user.id;
    const [[{ total_checks }]]        = await db.execute('SELECT COUNT(*) as total_checks FROM symptom_checks WHERE user_id=?', [uid]);
    const [[{ total_appointments }]]  = await db.execute('SELECT COUNT(*) as total_appointments FROM appointments WHERE user_id=?', [uid]);
    const [[{ upcoming_appointments }]] = await db.execute(
      "SELECT COUNT(*) as upcoming_appointments FROM appointments WHERE user_id=? AND status='scheduled' AND appointment_date>=CURDATE()", [uid]);
    const [[{ total_medications }]]   = await db.execute('SELECT COUNT(*) as total_medications FROM medications WHERE user_id=? AND is_active=1', [uid]);
    const [recent_checks]             = await db.execute('SELECT * FROM symptom_checks WHERE user_id=? ORDER BY created_at DESC LIMIT 5', [uid]);
    const [lv]                        = await db.execute('SELECT * FROM vitals WHERE user_id=? ORDER BY recorded_at DESC LIMIT 1', [uid]);

    return res.json({
      success: true,
      stats: { total_checks, total_appointments, upcoming_appointments, total_medications },
      recent_checks,
      latest_vitals: lv[0] || null
    });
  } catch (err) {
    console.error('Dashboard error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch stats: ' + err.message });
  }
};
