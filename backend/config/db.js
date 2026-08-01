const mysql = require('mysql2/promise');
require('dotenv').config();

let pool;

try {
  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'healthcare_ai',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 10000
  });
  console.log('✅ MySQL pool created for database:', process.env.DB_NAME || 'healthcare_ai');
} catch (err) {
  console.error('❌ Failed to create MySQL pool:', err.message);
}

module.exports = pool;
