const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const signToken = (id, email) =>
  jwt.sign({ id, email }, process.env.JWT_SECRET || 'healthcare_secret_2024', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });

exports.register = async (req, res) => {
  try {
    const { full_name, email, password, date_of_birth, gender, phone, blood_group } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.execute(
      'INSERT INTO users (full_name, email, password, date_of_birth, gender, phone, blood_group) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [full_name, email, hashedPassword, date_of_birth || null, gender || null, phone || null, blood_group || null]
    );

    await db.execute('INSERT INTO patient_profiles (user_id) VALUES (?)', [result.insertId]);

    const token = signToken(result.insertId, email);

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: { id: result.insertId, full_name, email, gender, blood_group }
    });
  } catch (err) {
    console.error('Register error:', err.message);
    return res.status(500).json({ success: false, message: 'Registration failed: ' + err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = signToken(user.id, user.email);

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: { id: user.id, full_name: user.full_name, email: user.email, gender: user.gender, blood_group: user.blood_group }
    });
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ success: false, message: 'Login failed: ' + err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const [users] = await db.execute(
      'SELECT id, full_name, email, date_of_birth, gender, phone, blood_group, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    return res.json({ success: true, user: users[0] });
  } catch (err) {
    console.error('GetMe error:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to fetch user: ' + err.message });
  }
};
