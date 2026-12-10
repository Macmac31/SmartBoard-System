// URL -> controller map. Who may call what is decided here (auth / STAFF / OWNER).
const router = require('express').Router();
const { auth, limiter, STAFF, OWNER } = require('../middleware/auth'), { wrap } = require('../utils/helpers');
const Auth = require('../controllers/auth.controller'), State = require('../controllers/state.controller'), Tenant = require('../controllers/tenant.controller'),
  Room = require('../controllers/room.controller'), Reading = require('../controllers/reading.controller'), Misc = require('../controllers/misc.controller'),
  Payment = require('../controllers/payment.controller'), Expense = require('../controllers/expense.controller'), Rate = require('../controllers/rate.controller'), User = require('../controllers/user.controller');
const Google = require('../controllers/google.controller'), Profile = require('../controllers/profile.controller');
router.post('/login', limiter, wrap(Auth.login));
router.post('/register', limiter, wrap(Auth.register));
router.get('/google/config', Google.config);
router.post('/google', limiter, wrap(Google.signin));
router.get('/me', auth, wrap(Auth.me));
router.put('/profile', auth, wrap(Profile.update));                    // My profile: any signed-in user, own account only
router.put('/profile/password', auth, limiter, wrap(Profile.password));
router.put('/profile/avatar', auth, wrap(Profile.avatar));
router.delete('/profile/avatar', auth, wrap(Profile.removeAvatar));
router.get('/state', auth, wrap(State.get));
router.post('/tenants', auth, STAFF, wrap(Tenant.create));
router.post('/pending/:uid', auth, STAFF, wrap(Tenant.verify));
router.delete('/pending/:uid', auth, STAFF, wrap(Tenant.reject));
router.put('/tenants/:id', auth, STAFF, wrap(Tenant.update));
router.post('/tenants/:id/checkout', auth, STAFF, wrap(Tenant.checkout));
router.post('/rooms', auth, OWNER, wrap(Room.create));
router.put('/rooms/:id', auth, OWNER, wrap(Room.update));
router.post('/readings', auth, STAFF, wrap(Reading.save));
router.post('/misc', auth, OWNER, wrap(Misc.create));
router.delete('/misc/:id', auth, OWNER, wrap(Misc.remove));
router.post('/payments', auth, STAFF, wrap(Payment.create));
router.post('/expenses', auth, OWNER, wrap(Expense.create));
router.delete('/expenses/:id', auth, OWNER, wrap(Expense.remove));
router.post('/rates', auth, OWNER, wrap(Rate.create));
router.put('/users/:id', auth, OWNER, wrap(User.setRole));
router.put('/users/:id/password', auth, OWNER, limiter, wrap(User.resetPassword));   // owner sets a new password for a staff / tenant who forgot theirs
router.delete('/users/:id', auth, OWNER, wrap(User.remove));
module.exports = router;