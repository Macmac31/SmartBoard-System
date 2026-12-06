// CONTROLLER: add rooms and change rent.
const Room = require('../models/room.model');
const { bad, num, money } = require('../utils/helpers');
exports.create = async (req, res) => {
  const b = req.body, no = String(b.no || '').trim(), f = Math.trunc(num(b.f));
  if (!no) throw bad('Enter a room number.');
  if (!(f >= 0 && f < 100)) throw bad('Enter a valid floor.');
  if (await Room.noTaken(no)) throw bad('Room number already exists.');
  res.status(201).json({ id: await Room.create(no, f, money(b.rent, 'Rent')) });
};
exports.updateRent = async (req, res) => {
  if (!(await Room.setRent(+req.params.id, money(req.body.rent, 'Rent')))) throw bad('Room not found.', 404);
  res.json({ ok: true });
};
