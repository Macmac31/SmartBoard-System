// CONTROLLER: utility and fee rates.
const Rate = require('../models/rate.model');
const { bad, isMonth, money } = require('../utils/helpers');
exports.create = async (req, res) => {
  const b = req.body;
  if (!['elec', 'water', 'wifi', 'garbage'].includes(b.t)) throw bad('Choose a valid rate type.');
  if (!isMonth(b.e)) throw bad('Choose a valid effective month.');
  await Rate.add(b.t, money(b.v, 'Rate'), b.e);
  res.status(201).json({ ok: true });
};
