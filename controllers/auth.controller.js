// CONTROLLER: log in, register, who am I.
const bcrypt = require('bcryptjs');
const User = require('../models/user.model'), Tenant = require('../models/tenant.model');
const { sign } = require('../middleware/auth'), { bad } = require('../utils/helpers'), { STAFF_CODE } = require('../config/env');
exports.login = async (req, res) => {
  const u = String(req.body.u || '').trim().toLowerCase(), p = String(req.body.p || '');
  const row = await User.findAuthByUsername(u);
  if (!row || !(await bcrypt.compare(p, row.password_hash))) throw bad('Wrong username or password.', 401);
  res.json({ token: sign(row.id), user: await User.profile(row.id) });
};
exports.register = async (req, res) => {
  const b = req.body, u = String(b.u || '').trim().toLowerCase(), n = String(b.n || '').trim(), r = b.r;
  if (u.length < 3 || u.length > 40) throw bad('Username must be 3-40 characters.');
  if (!n) throw bad('Enter your full name.');
  if (String(b.p || '').length < 6) throw bad('Password must be at least 6 characters.');
  if (b.p !== b.p2) throw bad('Passwords do not match.');
  if (!['tenant', 'staff', 'owner'].includes(r)) throw bad('Choose a valid role.');
  if (u.startsWith('g.')) throw bad('That username is not allowed. Choose another.');   // "g." is reserved for Google accounts, so nobody can pre-claim one
  if (await User.usernameTaken(u)) throw bad('That username is taken. Choose another.');
  let tid = null;
  if (r === 'tenant') {
    const t = await Tenant.findForRegistration(String(b.room || '').trim(), n);
    if (!t) throw bad('No tenant in that room matches that room number and full name. Use your name exactly as the owner entered it at check-in (the owner must check you in first).');
    if (await User.tenantTaken(t.id)) throw bad('That tenant already has an account. Ask the owner if you need it removed or reset.');
    tid = t.id;
  } else if (b.code !== STAFF_CODE) throw bad('Wrong staff / owner access code.');
  const id = await User.create(u, await bcrypt.hash(b.p, 10), n, r, tid);
  res.status(201).json({ token: sign(id), user: await User.profile(id) });
};
exports.me = async (req, res) => res.json({ user: await User.profile(req.user.id) });