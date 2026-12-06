// CONTROLLER: extra charges.
const Misc = require('../models/misc.model'), Room = require('../models/room.model');
const { bad, isMonth, money } = require('../utils/helpers');
exports.create = async (req, res) => {
  const b = req.body, d = String(b.desc || '').trim();
  if (!isMonth(b.m)) throw bad('Choose a valid month.');
  if (!d) throw bad('Enter a description.');
  if (!(await Room.exists(+b.room))) throw bad('Choose a room.');
  await Misc.add(+b.room, b.m, d, money(b.a));
  res.status(201).json({ ok: true });
};
exports.remove = async (req, res) => { await Misc.remove(+req.params.id); res.json({ ok: true }); };
