// Starts the server (npm start). Vercel runs the same app through api/index.js.
const { E } = require('./config/env'), { pool } = require('./config/db'), app = require('./app');
module.exports = app;   // lets hosts such as Vercel run the app as a function
if (require.main === module) {   // normal start: npm start
  pool.query('SELECT 1').then(() => app.listen(+E.PORT || 3000, () => console.log(`SmartBoard running at http://localhost:${E.PORT || 3000}`)))
    .catch(e => { console.error('Cannot connect to MySQL:', e.message, '\nCheck DB_* in your .env file and that MySQL is running, and that you ran: npm run setup'); process.exit(1); });
}