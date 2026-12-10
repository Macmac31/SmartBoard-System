// CONTROLLER: check in, edit and check out tenants.
const Tenant = require('../models/tenant.model'), Room = require('../models/room.model'), Ledger = require('../models/ledger.model'),
  User = require('../models/user.model');
const { bad, isDate, money, peso, today } = require('../utils/helpers');
exports.create = async (req, res) => {
  const b = req.body, n = String(b.n || '').trim(), room = +b.room;
  if (!n) throw bad('Enter the tenant name.');
  if (!isDate(b.in)) throw bad('Enter a valid move-in date.');
  if (!(await Room.exists(room))) throw bad('Choose a room.');
  const dep = b.dep === '' || b.dep == null ? 0 : money(b.dep, 'Deposit'), adv = b.adv === '' || b.adv == null ? 0 : money(b.adv, 'Advance');
  res.status(201).json({ id: await Tenant.checkIn(n, String(b.ph || ''), String(b.em || ''), room, b.in, dep, adv) });
};
// Verify a self-registered tenant: check them in to a room, or link them to a record that already exists.
const waiting = async id => { const x = (await User.pending()).find(p => p.id === +id); if (!x) throw bad('That account is no longer waiting for verification.', 404); return x; };
exports.verify = async (req, res) => {
  const a = await waiting(req.params.uid), b = req.body, m = /^([rt]):(\d+)$/.exec(String(b.to || ''));
  if (!m) throw bad('Choose a room.');
  let tid = +m[2];
  if (m[1] === 't') {
    const t = await Tenant.find(tid);
    if (!t || t.move_out || await User.tenantTaken(tid)) throw bad('That tenant record cannot be linked.');
  } else {
    const n = String(b.n || '').trim();
    if (!n) throw bad('Enter the tenant name.');
    if (!isDate(b.in)) throw bad('Enter a valid move-in date.');
    if (!(await Room.exists(tid))) throw bad('Choose a room.');
    const dep = b.dep ? money(b.dep, 'Deposit') : 0, adv = b.adv ? money(b.adv, 'Advance') : 0;
    tid = await Tenant.checkIn(n, String(b.ph || ''), String(b.em || ''), tid, b.in, dep, adv);
  }
  await User.link(a.id, tid);
  res.json({ ok: true });
};
exports.reject = async (req, res) => { await User.remove((await waiting(req.params.uid)).id); res.json({ ok: true }); };
exports.update = async (req, res) => {
  const b = req.body, id = +req.params.id, n = String(b.n || '').trim(), t = await Tenant.find(id);
  if (!t) throw bad('Tenant not found.', 404);
  if (!n) throw bad('Enter the tenant name.');
  if (!isDate(b.in)) throw bad('Enter a valid move-in date.');
  if (t.move_out && b.in > t.move_out) throw bad('Move-in date cannot be after the check-out date.');
  await Tenant.update(id, n, String(b.ph || ''), String(b.em || ''), b.in);
  res.json({ ok: true });
};
exports.checkout = async (req, res) => {
  const id = +req.params.id, t = await Tenant.find(id);
  if (!t) throw bad('Tenant not found.', 404);
  if (t.move_out) throw bad('This tenant is already checked out.');
  const held = await Ledger.depositHeld(id), x = req.body.deduct === '' || req.body.deduct == null ? 0 : money(req.body.deduct, 'Deduction');
  if (x > held) throw bad('Deduction must be between 0 and the deposit held.');
  await Tenant.checkOut(id, today(), held, `Check-out: refunded ${peso(held - x)}, deducted ${peso(x)}`);
  res.json({ ok: true });
};