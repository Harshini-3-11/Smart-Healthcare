require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5001;

// ─── Middleware ────────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ─── Routes ───────────────────────────────────────────────────
app.use('/api', require('./routes/index'));

// Health check
app.get('/', (_req, res) => {
  res.json({ message: '🏥 AI Healthcare API running', version: '1.0.0', status: 'healthy', port: PORT });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('❌ Unhandled error:', err.stack || err.message);
  res.status(500).json({ success: false, message: 'Internal server error', detail: err.message });
});

// ─── Start ────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║  🏥 Healthcare AI Server Started     ║');
  console.log('║  Port : ' + PORT + '                          ║');
  console.log('║  API  : http://localhost:' + PORT + '/api    ║');
  console.log('╚══════════════════════════════════════╝\n');
});
