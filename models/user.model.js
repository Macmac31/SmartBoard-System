// MODEL: all SQL for user accounts.
const { q, pool } = require('../config/db');
const USER = 'SELECT id, username u, full_name n, role r, tenant_id tid FROM users';
module.exports = {
  findById: async id => (await q(USER + ' WHERE id=?', [id]))[0],
  all: () => q(USER + ' ORDER BY id'),
  findAuthByUsername: async u => (await q('SELECT id, password_hash FROM users WHERE username=?', [u]))[0],
  tenantTaken: async tid => (await q('SELECT 1 FROM users WHERE tenant_id=?', [tid])).length > 0,
  usernameTaken: async u => (await q('SELECT 1 FROM users WHERE username=?', [u])).length > 0,
  create: async (u, hash, name, role, tid) => (await pool.query('INSERT INTO users (username, password_hash, full_name, role, tenant_id) VALUES (?,?,?,?,?)', [u, hash, name, role, tid]))[0].insertId,
  findRow: async id => (await q('SELECT id, tenant_id FROM users WHERE id=?', [id]))[0],
  setRole: (id, role) => q('UPDATE users SET role=? WHERE id=?', [role, id]),
  remove: id => q('DELETE FROM users WHERE id=?', [id])
};