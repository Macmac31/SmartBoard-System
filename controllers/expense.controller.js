// CONTROLLER: expenses.
const Expense = require('../models/expense.model');
const { bad, isDate, money } = require('../utils/helpers');
exports.create = async (req, res) => {
  const b = req.body, a = money(b.a), cat = String(b.cat || '').trim();
  if (!(a > 0)) throw bad('Enter an amount above zero.');
  if (!isDate(b.d)) throw bad('Enter a valid date.');
  if (!cat) throw bad('Choose a category.');
  await Expense.add(b.d, cat, String(b.desc || '').trim(), a);
  res.status(201).json({ ok: true });
};
exports.remove = async (req, res) => { await Expense.remove(+req.params.id); res.json({ ok: true }); };
