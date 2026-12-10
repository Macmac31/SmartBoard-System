// MODEL: all SQL for user accounts.
const { q, pool } = require('../config/db');
const USER = 'SELECT id, username u, full_name n, role r, tenant_id tid FROM users';
const PROFILE = 'SELECT u.id, u.username u, u.full_name n, u.role r, u.tenant_id tid, u.phone phone, u.email email, a.image img FROM users u LEFT JOIN user_avatars a ON a.user_id=u.id';   // the signed-in person (with picture)
module.exports = {
  profile: async id => (await q(PROFILE + ' WHERE u.id=?', [id]))[0],
  updateProfile: (id, name, phone, email) => q('UPDATE users SET full_name=?, phone=?, email=? WHERE id=?', [name, phone, email, id]),
  passwordHash: async id => ((await q('SELECT password_hash FROM users WHERE id=?', [id]))[0] || {}).password_hash,
  setPassword: (id, hash) => q('UPDATE users SET password_hash=? WHERE id=?', [hash, id]),
  setAvatar: (id, img) => q('INSERT INTO user_avatars (user_id, image) VALUES (?,?) ON DUPLICATE KEY UPDATE image=VALUES(image)', [id, img]),
  removeAvatar: id => q('DELETE FROM user_avatars WHERE user_id=?', [id]),
  pending: () => q("SELECT id, username u, full_name n, phone, email FROM users WHERE role='tenant' AND tenant_id IS NULL ORDER BY id"),
  link: (id, tid) => q("UPDATE users SET tenant_id=? WHERE id=? AND role='tenant' AND tenant_id IS NULL", [tid, id]),
  findById: async id => (await q(USER + ' WHERE id=?', [id]))[0],
  all: () => q(PROFILE + ' ORDER BY u.id'),   // owner only: includes contact details and picture
  findAuthByUsername: async u => (await q('SELECT id, password_hash FROM users WHERE username=?', [u]))[0],
  tenantTaken: async tid => (await q('SELECT 1 FROM users WHERE tenant_id=?', [tid])).length > 0,
  usernameTaken: async u => (await q('SELECT 1 FROM users WHERE username=?', [u])).length > 0,
  create: async (u, hash, name, role, tid) => (await pool.query('INSERT INTO users (username, password_hash, full_name, role, tenant_id) VALUES (?,?,?,?,?)', [u, hash, name, role, tid]))[0].insertId,
  findRow: async id => (await q('SELECT id, tenant_id FROM users WHERE id=?', [id]))[0],
  setRole: (id, role) => q('UPDATE users SET role=? WHERE id=?', [role, id]),
  remove: async id => { await q('DELETE FROM user_avatars WHERE user_id=?', [id]); return q('DELETE FROM users WHERE id=?', [id]); }
};