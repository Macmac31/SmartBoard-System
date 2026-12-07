// MODEL: rooms (capacity = beds, rent_mode = 'person' or 'room').
const { q, pool } = require('../config/db');
const SELECT = 'SELECT id, room_no `no`, floor f, rent, capacity cap, rent_mode `mode` FROM rooms';
module.exports = {
  all: () => q(SELECT + ' ORDER BY room_no'),
  byId: id => q(SELECT + ' WHERE id=?', [id]),
  exists: async id => (await q('SELECT 1 FROM rooms WHERE id=?', [id])).length > 0,
  noTaken: async no => (await q('SELECT 1 FROM rooms WHERE room_no=?', [no])).length > 0,
  create: async (no, floor, rent, cap, mode) => (await pool.query('INSERT INTO rooms (room_no, floor, rent, capacity, rent_mode) VALUES (?,?,?,?,?)', [no, floor, rent, cap, mode]))[0].insertId,
  update: async (id, rent, cap, mode) => (await pool.query('UPDATE rooms SET rent=?, capacity=?, rent_mode=? WHERE id=?', [rent, cap, mode, id]))[0].affectedRows
};