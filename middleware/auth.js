// Login check (JWT), role check and login rate limit.
const jwt = require('jsonwebtoken'), rateLimit = require('express-rate-limit');
const { E } = require('../config/env'), User = require('../models/user.model'), { bad, wrap } = require('../utils/helpers');
const sign = id => jwt.sign({ id }, E.JWT_SECRET, { expiresIn: '7d' });
const auth = wrap(async (req, res, next) => {
  let id;
  try { id = jwt.verify((req.headers.authorization || '').replace(/^Bearer /, ''), E.JWT_SECRET).id; } catch { throw bad('Please log in again.', 401); }
  const u = await User.findById(id);   // re-read every time so role changes / removals apply at once
  if (!u) throw bad('Please log in again.', 401);
  req.user = u; next();
});
const need = (...roles) => (req, res, next) => roles.includes(req.user.r) ? next() : next(bad('You do not have permission to do that.', 403));
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 40, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many attempts. Try again in a few minutes.' } });
module.exports = { sign, auth, limiter, STAFF: need('owner', 'staff'), OWNER: need('owner') };
