require('dotenv').config();
const { Pool } = require('pg');

// Database connection pool
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'parking_user',
  password: process.env.DB_PASSWORD || 'password123',
  database: process.env.DB_NAME || 'parking_db',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('connect', () => {
  console.log('✓ Database connected');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

// Query helper
const query = (text, params) => {
  return pool.query(text, params);
};

// Get client
const getClient = () => {
  return pool.connect();
};

module.exports = {
  pool,
  query,
  getClient,
};
