// CONTROLLER: add rooms and change a room's rent, beds and rent type.
const Room = require('../models/room.model'), Tenant = require('../models/tenant.model');
const { bad, num, money } = require('../utils/helpers');
const beds = v => { const n = Math.trunc(num(v)); if (!(n >= 1 && n <= 20)) throw bad('Beds per room must be between 1 and 20.'); return n; };
const rentMode = v => { if (!['person', 'room'].includes(v)) throw bad('Choose whether the rent is per person or for the whole room.'); return v; };
exports.create = async (req, res) => {
  const b = req.body, no = String(b.no || '').trim(), f = Math.trunc(num(b.f));
  if (!no) throw bad('Enter a room number.');
  if (!(f >= 0 && f < 100)) throw bad('Enter a valid floor.');
  if (await Room.noTaken(no)) throw bad('Room number already exists.');
  res.status(201).json({ id: await Room.create(no, f, money(b.rent, 'Rent'), b.cap == null || b.cap === '' ? 1 : beds(b.cap), b.mode == null || b.mode === '' ? 'person' : rentMode(b.mode)) });
};
exports.update = async (req, res) => {
  const id = +req.params.id, b = req.body, [cur] = await Room.byId(id);
  if (!cur) throw bad('Room not found.', 404);
  const cap = b.cap == null || b.cap === '' ? cur.cap : beds(b.cap), mode = b.mode == null || b.mode === '' ? cur.mode : rentMode(b.mode), n = await Tenant.headcount(id);
  if (cap < n) throw bad(`${n} ${n === 1 ? 'tenant lives' : 'tenants live'} in that room now, so it needs at least ${n} ${n === 1 ? 'bed' : 'beds'}.`);
  await Room.update(id, money(b.rent, 'Rent'), cap, mode);
  res.json({ ok: true });
};