const mysql = require('mysql2/promise');
const { getRequiredEnv, loadEnv } = require('./load-env');

async function connectToDatabase() {
  loadEnv();

  const port = Number(process.env.DB_PORT || 3306);
  if (!Number.isInteger(port) || port < 1) {
    throw new Error('DB_PORT must be a positive integer');
  }

  return mysql.createConnection({
    host: getRequiredEnv('DB_HOST'),
    port,
    user: getRequiredEnv('DB_USER'),
    password: getRequiredEnv('DB_PASSWORD', true),
    database: getRequiredEnv('DB_NAME'),
  });
}

module.exports = { connectToDatabase };
