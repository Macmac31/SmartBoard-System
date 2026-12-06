// CONTROLLER: meter readings (one per room per month; saving again replaces it).
const Reading = require('../models/reading.model'), Room = require('../models/room.model');
const { bad, isMonth, money } = require('../utils/helpers');
exports.save = async (req, res) => {
  const b = req.body, room = +b.room;
  if (!isMonth(b.m)) throw bad('Choose a valid month.');
  if (!(await Room.exists(room))) throw bad('Choose a room.');
  const pe = money(b.pe, 'Previous electricity reading'), ce = money(b.ce, 'Current electricity reading'),
    pw = money(b.pw, 'Previous water reading'), cw = money(b.cw, 'Current water reading');
  if (ce < pe || cw < pw) throw bad('Current reading cannot be lower than the previous reading.');
  await Reading.save(room, b.m, pe, ce, pw, cw);
  res.status(201).json({ ok: true });
};
