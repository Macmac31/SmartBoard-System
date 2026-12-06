// CONTROLLER: record payments, advances, deposits and advance credit.
const Ledger = require('../models/ledger.model'), Tenant = require('../models/tenant.model');
const { bad, isMonth, isDate, money, monthLabel } = require('../utils/helpers');
exports.create = async (req, res) => {
  const b = req.body, tid = +b.tid, a = money(b.a);
  if (!(a > 0)) throw bad('Enter an amount above zero.');
  if (!['rent', 'advance', 'deposit', 'apply'].includes(b.t)) throw bad('Choose a valid payment type.');
  if (!isMonth(b.m)) throw bad('Choose a valid month.');
  if (!isDate(b.d)) throw bad('Enter a valid date.');
  if (!(await Tenant.exists(tid))) throw bad('Choose a tenant.');
  if (b.t === 'apply' && a > (await Ledger.advanceBalance(tid)) + 0.001) throw bad('That is more than the advance balance.');
  const note = { rent: 'Rent & utilities', advance: 'Advance payment', deposit: 'Security deposit', apply: 'Advance applied to ' + monthLabel(b.m) + ' bill' }[b.t];
  await Ledger.add(tid, b.m, a, b.d, b.t, note);
  res.status(201).json({ ok: true });
};
