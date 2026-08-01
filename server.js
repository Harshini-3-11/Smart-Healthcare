require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, _res, next) => { console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`); next(); });

app.use('/api/auth', require('./routes/auth'));
app.use('/api/records', require('./routes/records'));
app.use('/api/prediction', require('./routes/prediction'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/medications', require('./routes/medications'));

app.get('/', (_req, res) => res.json({ message: '🏥 AI Health Predictor API', status: 'running', port: PORT }));
app.get('/api/health', (_req, res) => res.json({ status: 'OK', timestamp: new Date() }));

app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, _req, res, _next) => { console.error(err.stack); res.status(500).json({ message: 'Internal server error' }); });

app.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║   🏥 AI Health Predictor API Started     ║');
  console.log(`║   Port : ${PORT}                             ║`);
  console.log(`║   API  : http://localhost:${PORT}/api       ║`);
  console.log('╚══════════════════════════════════════════╝\n');
});
