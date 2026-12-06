/*
  Database – SQLite file with the bookings
  Purpose: opens the database when the server starts and makes sure the tables exist.
  - the database is one file, backend/data/hub.db, created automatically the first time
  - no database server is needed (SQLite runs inside Node through the better-sqlite3 package)
  - the services and events stay in frontend/assets/js/mock-data.js, only bookings are stored here
  Other files use it with: const db = require('./db');
*/

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

// Place of the database file (the data folder is not pushed to GitHub)
const dataFolder = path.join(__dirname, 'data');
const databaseFile = path.join(dataFolder, 'hub.db');

// Create the data folder the first time
if (!fs.existsSync(dataFolder)) {
  fs.mkdirSync(dataFolder, { recursive: true });
}

// Open the database (the file is created if it does not exist yet)
const db = new Database(databaseFile);

// Safer and faster writing when several requests arrive at once
db.pragma('journal_mode = WAL');

// Bookings table
// One row per booking. A cancelled booking is kept and marked as cancelled,
// so the cancellation link can say "this booking was already cancelled".
// - name, email, phone: the person who comes to the event
//   (when booking for someone else, their email and phone are optional)
// - booker_email: the person who made the booking for someone else (empty when booking for yourself)
// - emails are saved in lower case, so the double booking check finds Anna@... and anna@... as the same
db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    reference     TEXT    NOT NULL UNIQUE,
    event_id      TEXT    NOT NULL,
    session_date  TEXT    NOT NULL,
    for_whom      TEXT    NOT NULL CHECK (for_whom IN ('me', 'other')),
    name          TEXT    NOT NULL,
    email         TEXT,
    phone         TEXT,
    booker_email  TEXT,
    newsletter    INTEGER NOT NULL DEFAULT 0 CHECK (newsletter IN (0, 1)),
    language      TEXT    NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'pl', 'uk')),
    cancel_token  TEXT    NOT NULL UNIQUE,
    status        TEXT    NOT NULL DEFAULT 'booked' CHECK (status IN ('booked', 'cancelled')),
    created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
    cancelled_at  TEXT
  )
`);

// Fast search for the double booking check (bookings of the same session)
db.exec(`
  CREATE INDEX IF NOT EXISTS bookings_by_session
  ON bookings (event_id, session_date)
`);

module.exports = db;
