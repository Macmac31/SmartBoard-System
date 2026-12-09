// CONTROLLER: "My profile": name, contact info, password and profile picture (any signed-in user, their own account only).
const bcrypt = require('bcryptjs');
const User = require('../models/user.model'), Tenant = require('../models/tenant.model');
const { bad } = require('../utils/helpers');
const MAX_IMAGE = 150 * 1024;   // bytes after decoding; the browser sends a 256x256 JPEG of about 20 KB

exports.update = async (req, res) => {
  const b = req.body, n = String(b.n || '').trim().replace(/\s+/g, ' '), phone = String(b.phone || '').trim(), email = String(b.email || '').trim();
  if (!n) throw bad('Enter your name.');
  if (n.length > 120) throw bad('That name is too long.');
  if (phone && !/^[0-9+()\-.\s]{5,40}$/.test(phone)) throw bad('Enter a valid phone number.');
  if (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) throw bad('Enter a valid email address.');
  await User.updateProfile(req.user.id, n, phone || null, email || null);
  if (req.user.tid) await Tenant.setPhone(req.user.tid, phone);
  res.json({ user: await User.profile(req.user.id) });
};

exports.password = async (req, res) => {
  const b = req.body;
  if (req.user.u.startsWith('g.')) throw bad('You sign in with Google, so there is no password to change.');
  if (!(await bcrypt.compare(String(b.cur || ''), (await User.passwordHash(req.user.id)) || ''))) throw bad('Your current password is wrong.');   // 400, not 401: a 401 would log the person out
  if (String(b.p || '').length < 6) throw bad('The new password must be at least 6 characters.');
  if (b.p !== b.p2) throw bad('The new passwords do not match.');
  if (b.p === b.cur) throw bad('Choose a password different from the current one.');
  await User.setPassword(req.user.id, await bcrypt.hash(b.p, 10));
  res.json({ ok: true });
};

exports.avatar = async (req, res) => {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(req.body.image || ''));
  if (!m) throw bad('Choose a JPG, PNG or WebP picture.');
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > MAX_IMAGE) throw bad('That picture is too large. Try a smaller one.');
  const ok = m[1] === 'image/jpeg' ? buf[0] === 0xFF && buf[1] === 0xD8
    : m[1] === 'image/png' ? buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))
    : buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP';
  if (!ok) throw bad('That file is not a valid picture.');   // the file header must match what it claims to be
  await User.setAvatar(req.user.id, m[0]);
  res.json({ img: m[0] });
};

exports.removeAvatar = async (req, res) => { await User.removeAvatar(req.user.id); res.json({ ok: true }); };
