
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const poolConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
};

// Enable SSL whenever DB_SSL=true
if (process.env.DB_SSL === 'true') {
  const caPath =
    process.env.DB_SSL_CA_PATH ||
    path.join(__dirname, '../certs/ca.pem');

  if (!fs.existsSync(caPath)) {
    throw new Error(`MySQL SSL CA certificate not found: ${caPath}`);
  }

  poolConfig.ssl = {
    ca: fs.readFileSync(caPath, 'utf8'),
    rejectUnauthorized: true,
  };
}

const pool = mysql.createPool(poolConfig);

async function testConnection() {
  const [rows] = await pool.query('SELECT 1 AS result');
  return rows[0];
}

module.exports = {
  pool,
  testConnection,
};
