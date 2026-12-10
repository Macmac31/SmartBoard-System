// CONTROLLER: change roles and remove accounts (owner only).
const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const { bad } = require('../utils/helpers');
exports.setRole = async (req, res) => {
  const id = +req.params.id, role = req.body.role, u = await User.findRow(id);
  if (!u) throw bad('Account not found.', 404);
  if (id === req.user.id) throw bad("You can't change your own role.");
  if (!['owner', 'staff', 'tenant'].includes(role)) throw bad('Choose a valid role.');
  if (role === 'tenant' && !u.tenant_id) throw bad('A tenant account must be linked to a tenant record. Ask them to register as a tenant with their room number.');
  await User.setRole(id, role);
  res.json({ ok: true });
};
exports.remove = async (req, res) => {
  if (+req.params.id === req.user.id) throw bad("You can't remove your own account.");
  await User.remove(+req.params.id);
  res.json({ ok: true });
};

exports.resetPassword = async (req, res) => {   // owner sets a new password for someone who forgot theirs
  const id = +req.params.id, u = await User.findById(id), b = req.body;
  if (!u) throw bad('Account not found.', 404);
  if (id === req.user.id) throw bad('To change your own password, use My profile.');
  if (u.u.startsWith('g.')) throw bad('This person signs in with Google, so there is no password to reset.');
  const p = String(b.p || '');
  if (p.length < 6) throw bad('The new password must be at least 6 characters.');
  if (p.length > 72) throw bad('The new password is too long (72 characters at most).');   // bcrypt ignores everything after 72 bytes
  if (p !== b.p2) throw bad('The passwords do not match.');
  await User.setPassword(id, await bcrypt.hash(p, 10));
  res.json({ ok: true });
};