// MODEL: every payment, deposit, advance, advance-applied and refund.
const { q } = require('../config/db');
const SELECT = 'SELECT id, tenant_id tid, bill_month m, amount a, paid_on d, type t, note FROM ledger';
module.exports = {
  all: () => q(SELECT + ' ORDER BY id'),
  forTenant: tid => q(SELECT + ' WHERE tenant_id=? ORDER BY id', [tid]),
  add: (tid, m, a, d, t, note) => q('INSERT INTO ledger (tenant_id, bill_month, amount, paid_on, type, note) VALUES (?,?,?,?,?,?)', [tid, m, a, d, t, note]),
  depositHeld: async id => (await q("SELECT COALESCE(SUM(CASE type WHEN 'deposit' THEN amount WHEN 'refund' THEN -amount ELSE 0 END),0) dep FROM ledger WHERE tenant_id=?", [id]))[0].dep,
  advanceBalance: async id => (await q("SELECT COALESCE(SUM(CASE type WHEN 'advance' THEN amount WHEN 'apply' THEN -amount ELSE 0 END),0) adv FROM ledger WHERE tenant_id=?", [id]))[0].adv
};
