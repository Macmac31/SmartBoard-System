// CONTROLLER: sign in / sign up with Google.
// The browser gets a Google ID token; we verify it here, then hand back our own session token (same as /login).
// A Google account is stored as a normal user whose username is "g." + Google's permanent ID (fits VARCHAR(40)).
const { OAuth2Client } = require('google-auth-library'), bcrypt = require('bcryptjs'), crypto = require('crypto');
const User = require('../models/user.model'), Tenant = require('../models/tenant.model');
const { sign } = require('../middleware/auth'), { bad } = require('../utils/helpers'), { E, STAFF_CODE } = require('../config/env');
const client = new OAuth2Client();
exports.config = (req, res) => res.json({ clientId: E.GOOGLE_CLIENT_ID || '' });   // the client ID is public; the page needs it to draw the button
exports.signin = async (req, res) => {
  if (!E.GOOGLE_CLIENT_ID) throw bad('Google sign-in is not set up on the server yet.', 503);
  let p;
  try { p = (await client.verifyIdToken({ idToken: String(req.body.credential || ''), audience: E.GOOGLE_CLIENT_ID })).getPayload(); }
  catch (e) { throw bad('Google sign-in failed. Please try again.', 401); }
  if (!p.email_verified) throw bad('Your Google email is not verified.', 401);
  const u = 'g.' + p.sub, row = await User.findAuthByUsername(u);
  if (row) return res.json({ token: sign(row.id), user: await User.findById(row.id) });   // returning user
  // New user: only allowed from the Register tab (it sends a role).
  const b = req.body, r = b.r;
  if (!r) throw bad('No SmartBoard account is linked to this Google account yet. Use the Register tab to sign up with Google.', 404);
  if (!['tenant', 'staff', 'owner'].includes(r)) throw bad('Choose a valid role.');
  let tid = null;
  if (r === 'tenant') {
    const t = await Tenant.findForRegistration(String(b.room || '').trim(), String(b.n || ''));
    if (!t) throw bad('No tenant in that room matches that room number and full name. Use your name exactly as the owner entered it at check-in (the owner must check you in first).');
    if (await User.tenantTaken(t.id)) throw bad('That tenant already has an account. Ask the owner if you need it removed or reset.');
    tid = t.id;
  } else if (b.code !== STAFF_CODE) throw bad('Wrong staff / owner access code.');
  const name = String(b.n || p.name || p.email || 'Google user').trim().slice(0, 120);   // the name typed on the form wins
  const unusable = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);   // Google users never log in with a password
  const id = await User.create(u, unusable, name, r, tid);
  res.status(201).json({ token: sign(id), user: await User.findById(id) });
};