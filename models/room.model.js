// MODEL: rooms.
const { q, pool } = require('../config/db');
const SELECT = 'SELECT id, room_no `no`, floor f, rent FROM rooms';
module.exports = {
  all: () => q(SELECT + ' ORDER BY room_no'),
  byId: id => q(SELECT + ' WHERE id=?', [id]),
  exists: async id => (await q('SELECT 1 FROM rooms WHERE id=?', [id])).length > 0,
  noTaken: async no => (await q('SELECT 1 FROM rooms WHERE room_no=?', [no])).length > 0,
  create: async (no, floor, rent) => (await pool.query('INSERT INTO rooms (room_no, floor, rent) VALUES (?,?,?)', [no, floor, rent]))[0].insertId,
  setRent: async (id, rent) => (await pool.query('UPDATE rooms SET rent=? WHERE id=?', [rent, id]))[0].affectedRows
};
