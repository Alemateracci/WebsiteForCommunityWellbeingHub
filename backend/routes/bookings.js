/*
  Bookings API
  - POST /api/bookings          saves a booking from the booking page
  - GET  /api/bookings/cancel   the booking of a cancellation link, for the cancel page
  - POST /api/bookings/cancel   cancels the booking of a cancellation link

  POST /api/bookings
  Purpose: saves a booking from the booking page.
  The fields are checked in the browser only (validate.js), the server does not check them
  again (see the report, Table 17). Before saving, the server only checks for a double
  booking: the same person is not booked for the same event on the same date already.
  The values are saved with a parameterised query, so typed text can never change the database.
  Then it saves the booking with a reference (shown to the visitor) and a cancellation
  token (secret, only sent by email), answers with the reference and after that
  sends the confirmation email with the cancellation link (mailer.js).

  What the front end sends (JSON):
  {
    "language": "en",                 en, pl or uk
    "event": "chair-yoga",            event id from mock-data.js
    "date": "2026-12-10",             session date, YYYY-MM-DD
    "forWhom": "me",                  me or other
    "name": "Anna Kowalska",          the person who comes
    "email": "anna@example.com",      the person's email (optional when booking for someone else)
    "phone": "+48 600 123 456",       optional
    "bookerEmail": "",                when booking for someone else: the person making the booking
    "newsletter": false               consent for the newsletter
  }

  Answers:
  - 201 { ok: true, reference: "CWH-7K3QXP" }
  - 409 { ok: false, error: "duplicate" }
  - 500 { ok: false, error: "server_error" }   anything else that goes wrong (server.js)

  GET /api/bookings/cancel?token=…  and  POST /api/bookings/cancel  with { "token": "…" }
  Purpose: the cancellation link in the confirmation email opens the cancel page with the
  secret token. The page asks for the booking (GET) to show what will be cancelled, and
  "Yes, cancel my booking" cancels it (POST). The booking is kept in the database with
  the status "cancelled", and a cancellation email is sent.
  Only the event and date are sent back, never the name or email, so a link that someone
  else sees does not show personal details.
  Answers:
  - 200 { ok: true, booking: { event: "chair-yoga", date: "2026-12-10", language: "en" } }
  - 404 { ok: false, error: "not_found" }           no booking with this token
  - 409 { ok: false, error: "already_cancelled" }   the booking was cancelled before
  - 500 { ok: false, error: "server_error" }
*/

const crypto = require('crypto');
const express = require('express');
const db = require('../db');
const mailer = require('../mailer');
const confirmationEmail = require('../emails/booking-confirmation');
const cancelledEmail = require('../emails/booking-cancelled');

const router = express.Router();

/* ---------- Settings ---------- */

// Characters for the reference: no letters and numbers that look alike (O and 0, I and 1),
// the same as makeReference() in booking.js used before
const referenceCharacters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/* ---------- Reading the values ---------- */

// A text value without spaces at the ends, or '' when it is missing or not text
function readText(value) {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim();
}

// true only when the value is really true (not "true", not 1)
function readTick(value) {
  return value === true;
}

/* ---------- Double booking ---------- */

// The same person already has a booking (not cancelled) for this session when:
// - the same email is booked for it, or
// - the same name is booked for it by the same booker
//   (when booking for someone else, the person may have no email)
function isAlreadyBooked(booking) {
  const sameSessionBookings = db.prepare(`
    SELECT name, email, booker_email
    FROM bookings
    WHERE event_id = ? AND session_date = ? AND status = 'booked'
  `).all(booking.event, booking.date);

  const newName = booking.name.toLowerCase();
  const newContact = getContactEmail(booking);

  for (const saved of sameSessionBookings) {
    if (booking.email !== '' && saved.email === booking.email) {
      return true;
    }

    let savedContact = saved.email;

    if (saved.booker_email) {
      savedContact = saved.booker_email;
    }

    if (saved.name.toLowerCase() === newName && savedContact === newContact) {
      return true;
    }
  }

  return false;
}

// Where the emails about the booking go: the booker when booking for someone else
function getContactEmail(booking) {
  if (booking.forWhom === 'other') {
    return booking.bookerEmail;
  }

  return booking.email;
}

/* ---------- Reference and cancellation token ---------- */

// Short code to read out on the phone, e.g. CWH-7K3QXP
function makeReference() {
  let reference = 'CWH-';

  for (let index = 0; index < 6; index++) {
    const position = crypto.randomInt(referenceCharacters.length);

    reference = reference + referenceCharacters.charAt(position);
  }

  return reference;
}

// A reference that no other booking has yet
function makeUniqueReference() {
  const findReference = db.prepare('SELECT id FROM bookings WHERE reference = ?');
  let reference = makeReference();

  while (findReference.get(reference)) {
    reference = makeReference();
  }

  return reference;
}

// Long random secret for the cancellation link (cannot be guessed)
function makeCancelToken() {
  return crypto.randomBytes(32).toString('base64url');
}

/* ---------- The route ---------- */

router.post('/', function (request, response) {
  let body = request.body;

  if (!body || typeof body !== 'object') {
    body = {};
  }

  // Emails in lower case, so Anna@Example.com and anna@example.com are the same,
  // and one space between the parts of the name, so "Anna  Kowalska" is "Anna Kowalska"
  const booking = {
    language: readText(body.language),
    event: readText(body.event),
    date: readText(body.date),
    forWhom: readText(body.forWhom),
    name: readText(body.name).replace(/\s+/g, ' '),
    email: readText(body.email).toLowerCase(),
    phone: readText(body.phone),
    bookerEmail: readText(body.bookerEmail).toLowerCase(),
    newsletter: readTick(body.newsletter)
  };

  // 1. Double booking
  if (isAlreadyBooked(booking)) {
    response.status(409).json({ ok: false, error: 'duplicate' });
    return;
  }

  // 2. Save
  const reference = makeUniqueReference();
  const cancelToken = makeCancelToken();

  let email = null;
  let phone = null;
  let bookerEmail = null;
  let newsletter = 0;

  if (booking.email !== '') {
    email = booking.email;
  }

  if (booking.phone !== '') {
    phone = booking.phone;
  }

  if (booking.forWhom === 'other') {
    bookerEmail = booking.bookerEmail;
  }

  if (booking.newsletter) {
    newsletter = 1;
  }

  db.prepare(`
    INSERT INTO bookings
      (reference, event_id, session_date, for_whom, name, email, phone,
       booker_email, newsletter, language, cancel_token)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    reference,
    booking.event,
    booking.date,
    booking.forWhom,
    booking.name,
    email,
    phone,
    bookerEmail,
    newsletter,
    booking.language,
    cancelToken
  );

  // The cancellation token is not sent back: it only goes to the visitor's email
  response.status(201).json({ ok: true, reference: reference });

  // 3. Confirmation email, after answering, so the visitor never waits for Ethereal
  sendEmail(confirmationEmail.buildBookingConfirmation, {
    language: booking.language,
    eventId: booking.event,
    date: booking.date,
    forWhom: booking.forWhom,
    name: booking.name,
    email: booking.email,
    bookerEmail: booking.bookerEmail,
    reference: reference,
    cancelToken: cancelToken
  });
});

/* ---------- Cancelling with the link from the email ---------- */

// The booking with this cancellation token, or undefined when there is none
function findByToken(token) {
  if (typeof token !== 'string' || token === '') {
    return undefined;
  }

  return db.prepare('SELECT * FROM bookings WHERE cancel_token = ?').get(token);
}

// The answer for a token that has no booking or a cancelled one; true when it was sent
function answerProblem(response, saved) {
  if (!saved) {
    response.status(404).json({ ok: false, error: 'not_found' });
    return true;
  }

  if (saved.status === 'cancelled') {
    response.status(409).json({ ok: false, error: 'already_cancelled' });
    return true;
  }

  return false;
}

// Only what the cancel page needs to show the booking (no name, no email)
function describeForPage(saved) {
  return {
    event: saved.event_id,
    date: saved.session_date,
    language: saved.language
  };
}

// GET /api/bookings/cancel?token=…  – show the booking on the cancel page
router.get('/cancel', function (request, response) {
  const saved = findByToken(request.query.token);

  if (answerProblem(response, saved)) {
    return;
  }

  response.json({ ok: true, booking: describeForPage(saved) });
});

// POST /api/bookings/cancel  { token }  – cancel the booking
router.post('/cancel', function (request, response) {
  let body = request.body;

  if (!body || typeof body !== 'object') {
    body = {};
  }

  const saved = findByToken(body.token);

  if (answerProblem(response, saved)) {
    return;
  }

  // Kept in the database with the status and the time of cancelling
  db.prepare(`
    UPDATE bookings
    SET status = 'cancelled', cancelled_at = datetime('now')
    WHERE id = ?
  `).run(saved.id);

  response.json({ ok: true, booking: describeForPage(saved) });

  // Cancellation email, after answering
  sendEmail(cancelledEmail.buildBookingCancelled, {
    language: saved.language,
    eventId: saved.event_id,
    date: saved.session_date,
    forWhom: saved.for_whom,
    name: saved.name,
    email: saved.email,
    bookerEmail: saved.booker_email,
    reference: saved.reference
  });
});

/* ---------- Sending an email ---------- */

// Builds an email and sends it to Ethereal. A problem never stops the booking or the
// cancellation: it is only written to the terminal.
function sendEmail(buildEmail, booking) {
  try {
    const email = buildEmail(booking);

    if (email === null) {
      console.error('Email not sent: event "' + booking.eventId + '" is not in mock-data.js (booking ' + booking.reference + ')');
      return;
    }

    mailer.send(email);
  } catch (error) {
    // For example a date that does not exist
    console.error('Email not sent for booking ' + booking.reference + ': ' + error.message);
  }
}

module.exports = router;
