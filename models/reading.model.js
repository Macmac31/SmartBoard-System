// MODEL: monthly electricity and water meter readings.
const { q } = require('../config/db');
const SELECT = 'SELECT room_id room, bill_month m, prev_elec pe, curr_elec ce, prev_water pw, curr_water cw FROM readings';
module.exports = {
  all: () => q(SELECT),
  forRoom: rid => q(SELECT + ' WHERE room_id=?', [rid]),
  save: (room, m, pe, ce, pw, cw) => q(`INSERT INTO readings (room_id, bill_month, prev_elec, curr_elec, prev_water, curr_water) VALUES (?,?,?,?,?,?)
    ON DUPLICATE KEY UPDATE prev_elec=VALUES(prev_elec), curr_elec=VALUES(curr_elec), prev_water=VALUES(prev_water), curr_water=VALUES(curr_water)`, [room, m, pe, ce, pw, cw])
};
