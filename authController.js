const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const signToken = (user) => jwt.sign(
  { id: user.id, email: user.email, role: user.role },
  process.env.JWT_SECRET || 'health_secret_2024',
  { expiresIn: process.env.JWT_EXPIRE || '7d' }
);

exports.register = async (req, res) => {
  try {
    const { name, email, password, age, gender, phone, blood_group } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required.' });
    const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(400).json({ message: 'Email already registered.' });
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password, age, gender, phone, blood_group) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, email, hashed, age || null, gender || null, phone || null, blood_group || null]
    );
    const user = { id: result.insertId, name, email, role: 'patient' };
    res.status(201).json({ message: 'Registration successful', token: signToken(user), user });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ message: 'Registration failed: ' + err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required.' });
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(400).json({ message: 'Invalid email or password.' });
    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid email or password.' });
    const userData = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.json({ message: 'Login successful', token: signToken(userData), user: userData });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Login failed: ' + err.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, name, email, role, age, gender, phone, blood_group, address, emergency_contact, emergency_phone, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'User not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch profile: ' + err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, age, gender, phone, blood_group, address, emergency_contact, emergency_phone } = req.body;
    await db.execute(
      'UPDATE users SET name=?, age=?, gender=?, phone=?, blood_group=?, address=?, emergency_contact=?, emergency_phone=? WHERE id=?',
      [name, age || null, gender || null, phone || null, blood_group || null, address || null, emergency_contact || null, emergency_phone || null, req.user.id]
    );
    res.json({ message: 'Profile updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile: ' + err.message });
  }
};
