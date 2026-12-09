// MODEL: all SQL for tenants (check-in and check-out also write to the ledger).
const { q, tx } = require('../config/db'), { bad } = require('../utils/helpers');
const norm = s => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase();   // names match ignoring case and extra spaces
const SELECT = "SELECT id, name n, phone ph, contact em, room_id room, move_in `in`, IFNULL(move_out,'') `out` FROM tenants";
const STAYS = "SELECT id, room_id room, move_in `in`, IFNULL(move_out,'') `out` FROM tenants";   // who lived where and when (no names: safe to show roommates' count)
const INS = 'INSERT INTO ledger (tenant_id, bill_month, amount, paid_on, type, note) VALUES (?,?,?,?,?,?)';
module.exports = {
  all: () => q(SELECT + ' ORDER BY id'),
  byId: id => q(SELECT + ' WHERE id=?', [id]),
  find: async id => (await q('SELECT move_out FROM tenants WHERE id=?', [id]))[0],
  exists: async id => (await q('SELECT 1 FROM tenants WHERE id=?', [id])).length > 0,
  roomOf: async id => (await q('SELECT room_id FROM tenants WHERE id=?', [id]))[0],
  activeInRoomNo: async no => (await q('SELECT t.id FROM tenants t JOIN rooms r ON r.id=t.room_id WHERE r.room_no=? AND t.move_out IS NULL', [no]))[0],
  setPhone: (id, phone) => q('UPDATE tenants SET phone=? WHERE id=?', [phone, id]),   // a tenant who edits their number on My profile updates the owner's record too
  headcount: async room => (await q('SELECT COUNT(*) n FROM tenants WHERE room_id=? AND move_out IS NULL', [room]))[0].n,
  stays: room => room == null ? q(STAYS + ' ORDER BY id') : q(STAYS + ' WHERE room_id=? ORDER BY id', [room]),
  // Registration: a tenant is found by room number + full name (a room can hold several people).
  findForRegistration: async (no, name) => (await q('SELECT t.id, t.name FROM tenants t JOIN rooms r ON r.id=t.room_id WHERE r.room_no=? AND t.move_out IS NULL', [no])).find(t => norm(t.name) === norm(name)),
  checkIn: (n, ph, em, room, moveIn, dep, adv) => tx(async c => {
    const [[rm]] = await c.query('SELECT capacity FROM rooms WHERE id=? FOR UPDATE', [room]);   // lock the room so two check-ins can't take the last bed together
    const [[{ cnt }]] = await c.query('SELECT COUNT(*) cnt FROM tenants WHERE room_id=? AND move_out IS NULL', [room]);
    if (cnt >= rm.capacity) throw bad(rm.capacity === 1 ? 'That room is already occupied.' : `That room is full (${cnt} of ${rm.capacity} beds taken).`);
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