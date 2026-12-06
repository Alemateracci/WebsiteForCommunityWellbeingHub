/*
  Community Wellbeing Hub – back end (Node.js + Express)
  Purpose: runs the whole website from one server.
  - serves the front end (frontend/ folder, root index.html, robots.txt, sitemap.xml, llms.txt)
  - answers the API under /api (bookings and their cancellation)
  - opens the SQLite database with the bookings (db.js)
  - prepares the sending of emails to the Ethereal test inbox (mailer.js)
  - shows the error page in the right language when a page is not found
  Settings (port and website address) are read from backend/.env, see .env.example.
  Start with: npm start (or npm run dev to restart on every save)
*/

const path = require('path');
const dotenv = require('dotenv');
const express = require('express');

// Settings from backend/.env (the file is not pushed to GitHub)
// Loaded first, so every other file can already read them
dotenv.config({ path: path.join(__dirname, '.env'), quiet: true });

// Database (opened and prepared once, when the server starts) and API routes
const db = require('./db');
const mailer = require('./mailer');
const apiRoutes = require('./routes/api');

// Folders of the project
const projectFolder = path.join(__dirname, '..');
const frontendFolder = path.join(projectFolder, 'frontend');

// Files in the project root that visitors and search engines may open
const rootFiles = ['index.html', 'robots.txt', 'sitemap.xml', 'llms.txt'];

// Languages of the website, English is used when the address has no language
const languages = ['en', 'pl', 'uk'];
const defaultLanguage = 'en';

// Port from .env, 3000 when it is not set
let port = 3000;

if (process.env.PORT) {
  port = Number(process.env.PORT);
}

const app = express();

// Do not tell visitors which server software is used
app.disable('x-powered-by');

// Security headers (the same as in .htaccess)
app.use(function (request, response, next) {
  response.set('X-Content-Type-Options', 'nosniff');
  response.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.set('X-Frame-Options', 'SAMEORIGIN');
  response.set('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
  next();
});

// Form data sent by the front end arrives as JSON, small forms only
app.use(express.json({ limit: '20kb' }));

// API for the front end
app.use('/api', apiRoutes);

// Front end files: pages, styles, scripts, fonts and images
// "no-cache": the browser may keep a copy but must ask the server every time whether the
// file changed. An unchanged file is not sent again (answer 304), a changed one is, so a page
// never mixes new HTML with an old script or style sheet.
app.use('/frontend', express.static(frontendFolder, {
  setHeaders: function (response) {
    response.set('Cache-Control', 'no-cache');
  }
}));

// Root files: language redirect page and the files for search engines and AI tools
app.get('/', function (request, response) {
  response.sendFile(path.join(projectFolder, 'index.html'));
});

for (const fileName of rootFiles) {
  app.get('/' + fileName, function (request, response) {
    response.sendFile(path.join(projectFolder, fileName));
  });
}

// Page or API address not found
app.use(function (request, response) {
  // API: short answer in JSON, the front end shows the message in the page language
  if (request.path.startsWith('/api/')) {
    response.status(404).json({ ok: false, error: 'not_found' });
    return;
  }

  // Website: error page in the language of the address (/frontend/pl/... → Polish)
  let language = defaultLanguage;

  for (const code of languages) {
    if (request.path.startsWith('/frontend/' + code + '/')) {
      language = code;
    }
  }

  response.status(404).sendFile(path.join(frontendFolder, language, 'error.html'));
});

// Something went wrong on the server
// (Express knows this is the error handler because the function has four parameters)
app.use(function (error, request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  // Any problem (also form data that is broken or too large):
  // written to the terminal, visitors only see a short message
  console.error(error);

  if (request.path.startsWith('/api/')) {
    response.status(500).json({ ok: false, error: 'server_error' });
    return;
  }

  response.status(500).type('text').send('Something went wrong on the server. Please try again later.');
});

// Start the server
app.listen(port, function () {
  console.log('Community Wellbeing Hub is running at http://localhost:' + port);
  console.log('Database: ' + db.name);
  console.log('Press Ctrl+C to stop.');

  // Get the Ethereal test inbox ready and print its login
  mailer.setUp();
});

// Close the database properly when the server is stopped (Ctrl+C)
process.on('SIGINT', function () {
  db.close();
  console.log('Server stopped.');
  process.exit(0);
});
