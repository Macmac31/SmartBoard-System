// CONTROLLER: one call that returns everything the portal needs, filtered by role.
const Tenant = require('../models/tenant.model'), Room = require('../models/room.model'), Ledger = require('../models/ledger.model'),
  Reading = require('../models/reading.model'), Misc = require('../models/misc.model'), Rate = require('../models/rate.model'),
  Expense = require('../models/expense.model'), User = require('../models/user.model');
exports.get = async (req, res) => {
  const u = req.user, S = { users: [], exp: [] };
  if (u.r !== 'tenant') {
    [S.tenants, S.rooms, S.ledger, S.readings, S.misc, S.stays] = await Promise.all([Tenant.all(), Room.all(), Ledger.all(), Reading.all(), Misc.all(), Tenant.stays()]);
  } else {   // a tenant only ever receives their own records
    const me = await Tenant.roomOf(u.tid), rid = me ? me.room_id : 0;
    [S.tenants, S.rooms, S.ledger, S.readings, S.misc, S.stays] = await Promise.all([Tenant.byId(u.tid), Room.byId(rid), Ledger.forTenant(u.tid), Reading.forRoom(rid), Misc.forRoom(rid), Tenant.stays(rid)]);   // stays = move-in/out dates of everyone in the room (no names), so shared bills split correctly
  }
  if (u.r !== 'tenant') S.pending = await User.pending();
  S.rates = await Rate.all();
  if (u.r === 'owner') { S.users = await User.all(); S.exp = await Expense.all(); }
  res.json(S);
};