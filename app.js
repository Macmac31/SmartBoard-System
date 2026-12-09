// Builds the Express app. server.js starts it; Vercel runs it through api/index.js.
const path = require('path'), express = require('express'), cors = require('cors'), helmet = require('helmet');
const { E, PROD } = require('./config/env'), routes = require('./routes'), { notFound, errorHandler } = require('./middleware/errors');
const app = express();
app.set('trust proxy', 1);                                   // hosts put a proxy in front (correct IPs for rate limiting)
app.use(helmet({ contentSecurityPolicy: false }));
if (!PROD) app.use(cors());                                  // local dev (e.g. VS Code Live Server)
else if (E.CORS_ORIGIN) app.use(cors({ origin: E.CORS_ORIGIN.split(',') }));
app.use('/api/profile/avatar', express.json({ limit: '300kb' }));   // profile pictures (about 30 KB) need more room than the 100 KB default
app.use(express.json({ limit: '100kb' }));
app.get('/healthz', (req, res) => res.send('ok'));
app.use(express.static(path.join(__dirname, 'public')));     // the VIEW: public/index.html, portal.html, css/, js/
app.use('/api', routes);
app.use('/api', notFound);
app.use(errorHandler);
module.exports = app;