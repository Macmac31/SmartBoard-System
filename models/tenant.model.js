// MODEL: all SQL for tenants (check-in and check-out also write to the ledger).
const { q, tx } = require('../config/db');
const SELECT = "SELECT id, name n, phone ph, contact em, room_id room, move_in `in`, IFNULL(move_out,'') `out` FROM tenants";
const INS = 'INSERT INTO ledger (tenant_id, bill_month, amount, paid_on, type, note) VALUES (?,?,?,?,?,?)';
module.exports = {
  all: () => q(SELECT + ' ORDER BY id'),
  byId: id => q(SELECT + ' WHERE id=?', [id]),
  find: async id => (await q('SELECT move_out FROM tenants WHERE id=?', [id]))[0],
  exists: async id => (await q('SELECT 1 FROM tenants WHERE id=?', [id])).length > 0,
  roomOf: async id => (await q('SELECT room_id FROM tenants WHERE id=?', [id]))[0],
  activeInRoomNo: async no => (await q('SELECT t.id FROM tenants t JOIN rooms r ON r.id=t.room_id WHERE r.room_no=? AND t.move_out IS NULL', [no]))[0],
  roomOccupied: async room => (await q('SELECT 1 FROM tenants WHERE room_id=? AND move_out IS NULL', [room])).length > 0,
  checkIn: (n, ph, em, room, moveIn, dep, adv) => tx(async c => {
    const [r] = await c.query('INSERT INTO tenants (name, phone, contact, room_id, move_in) VALUES (?,?,?,?,?)', [n, ph, em, room, moveIn]);
    for (const [t, v, note] of [['deposit', dep, 'Security deposit'], ['advance', adv, 'Advance payment']])
      if (v > 0) await c.query(INS, [r.insertId, moveIn.slice(0, 7), v, moveIn, t, note]);
    return r.insertId;
  }),
  update: (id, n, ph, em, moveIn) => q('UPDATE tenants SET name=?, phone=?, contact=?, move_in=? WHERE id=?', [n, ph, em, moveIn, id]),
  checkOut: (id, date, held, note) => tx(async c => {
    await c.query('UPDATE tenants SET move_out=? WHERE id=?', [date, id]);
    if (held > 0) await c.query(INS, [id, date.slice(0, 7), held, date, 'refund', note]);
  })
};
