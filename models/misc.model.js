// MODEL: one-off extra charges on a room's bill.
const { q } = require('../config/db');
const SELECT = 'SELECT id, room_id room, bill_month m, description `desc`, amount a FROM misc_charges';
module.exports = {
  all: () => q(SELECT + ' ORDER BY id'),
  forRoom: rid => q(SELECT + ' WHERE room_id=? ORDER BY id', [rid]),
  add: (room, m, desc, a) => q('INSERT INTO misc_charges (room_id, bill_month, description, amount) VALUES (?,?,?,?)', [room, m, desc, a]),
  remove: id => q('DELETE FROM misc_charges WHERE id=?', [id])
};
