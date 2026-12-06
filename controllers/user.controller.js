// CONTROLLER: change roles and remove accounts (owner only).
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
