// Reads .env and checks the secrets once, at start-up.
require('dotenv').config();
const E = process.env;
if (!E.JWT_SECRET || E.JWT_SECRET.length < 16) { console.error('Missing JWT_SECRET in .env (use 16+ random characters).'); process.exit(1); }
const STAFF_CODE = E.STAFF_CODE || 'SMART2026', PROD = E.NODE_ENV === 'production';
if (PROD && (!E.STAFF_CODE || E.STAFF_CODE === 'SMART2026' || E.STAFF_CODE.length < 8)) {
  console.error('For a public site, set STAFF_CODE to your own secret code (8+ characters, not SMART2026).'); process.exit(1);
}
if (PROD && /change-me/i.test(E.JWT_SECRET)) { console.error('Set a real random JWT_SECRET.'); process.exit(1); }
module.exports = { E, STAFF_CODE, PROD };
