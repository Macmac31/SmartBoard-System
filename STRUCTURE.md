# SmartBoard – project structure (MVC)

```
server.js                start the server (npm start) – also what Vercel runs via api/index.js
app.js                   builds the Express app (middleware, routes, static files, errors)
config/    env.js, db.js            .env checks and the MySQL connection
routes/    index.js                 URL -> controller (and who may call it)
middleware/ auth.js, errors.js      login/role checks, error replies
controllers/                        CONTROLLER: validate input, apply the rules, answer the request
models/                             MODEL: all SQL (one file per table)
utils/     helpers.js               small shared helpers
database/  schema.sql, setup.js     create tables  (npm run setup)
public/                             VIEW: what the browser loads
  index.html, portal.html           page markup only
  css/    home.css, portal.css      styles
  js/     splash.js, home.js, music.js
  js/portal/  utils.js  model.js  view.js  controller.js     (the portal's own MVC, loaded in this order)
  Images/, Videos/                  your media (not included here)
```
Request flow: browser -> routes -> middleware -> controller -> model -> MySQL.
Portal flow: click -> controller.js -> API -> model.js (data) -> view.js (redraw).
