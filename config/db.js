// MySQL connection pool shared by every model.
const mysql = require('mysql2/promise');
const { E } = require('./env');
const pool = mysql.createPool({
  host: E.DB_HOST || 'localhost', port: +E.DB_PORT || 3306, user: E.DB_USER || 'root', password: E.DB_PASSWORD || '',
  database: E.DB_NAME || 'smartboard', charset: 'utf8mb4',
  ssl: E.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,   // needed by cloud databases
  waitForConnections: true, connectionLimit: +E.DB_POOL || 10,
  decimalNumbers: true,   // DECIMAL columns come back as numbers
  dateStrings: true       // DATE columns come back as 'YYYY-MM-DD'
});
const q = async (sql, p) => (await pool.query(sql, p))[0];
async function tx(fn) { const c = await pool.getConnection(); try { await c.beginTransaction(); const r = await fn(c); await c.commit(); return r; } catch (e) { await c.rollback(); throw e; } finally { c.release(); } }
module.exports = { pool, q, tx };
