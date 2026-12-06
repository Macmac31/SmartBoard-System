// MODEL: electricity, water, Wi-Fi and garbage rates by effective month.
const { q } = require('../config/db');
module.exports = {
  all: () => q('SELECT id, type t, rate_value v, effective_month e FROM rates'),
  add: (type, value, month) => q('INSERT INTO rates (type, rate_value, effective_month) VALUES (?,?,?)', [type, value, month])
};
