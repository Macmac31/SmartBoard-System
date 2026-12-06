// MODEL: money spent by the boarding house.
const { q } = require('../config/db');
module.exports = {
  all: () => q('SELECT id, spent_on d, category cat, description `desc`, amount a FROM expenses ORDER BY spent_on DESC, id DESC'),
  add: (d, cat, desc, a) => q('INSERT INTO expenses (spent_on, category, description, amount) VALUES (?,?,?,?)', [d, cat, desc, a]),
  remove: id => q('DELETE FROM expenses WHERE id=?', [id])
};
