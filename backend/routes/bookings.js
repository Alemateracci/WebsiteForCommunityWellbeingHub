/*
  Bookings API – POST /api/bookings
  Purpose: saves a booking from the booking page.
  The server checks everything again, because checks in the browser can be skipped:
  1. every field, with the same rules as the front end (validate.js)
  2. the event and date: the event exists, has a session on that date, the session has not
     started yet, is within the next 8 weeks and is not full (same sessions as mock-data.js)
  3. double booking: the same person is not booked for the same session already
  Then it saves the booking with a reference (shown to the visitor) and a cancellation
  token (secret, sent only by email in the next step) and answers with the reference.

  What the front end sends (JSON):
  {
    "language": "en",                 en, pl or uk
    "event": "chair-yoga",            event id from mock-data.js
    "date": "2026-12-10",             session date, YYYY-MM-DD
    "forWhom": "me",                  me or other
    "name": "Anna Kowalska",          the person who comes
    "email": "anna@example.com",      required for me, optional for other
    "phone": "+48 600 123 456",       optional
    "bookerEmail": "",                required for other: the person making the booking
    "privacyAccepted": true,          both required
    "dataAccepted": true,
    "newsletter": false               optional
  }

  Answers:
  - 201 { ok: true, reference: "CWH-7K3QXP" }
  - 400 { ok: false, error: "invalid_fields", fields: { name: "format", ... } }
        field problems: "required", "format" or "too_long"
  - 400 { ok: false, error: "session_not_available" }   no such event or date, or already started
  - 409 { ok: false, error: "session_full" }
  - 409 { ok: false, error: "duplicate" }
*/

const crypto = require('crypto');
const express = require('express');
const db = require('../db');
const shared = require('../shared');

const router = express.Router();

/* ---------- Settings ---------- */

// Same booking window as the booking page (daysAhead in booking.js)
const daysAhead = 56;

const languages = ['en', 'pl', 'uk'];

// Same longest lengths as the maxlength of the form fields
const longest = {
  name: 80,
  email: 254,
  phone: 20
};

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

/* ---------- Checking the fields ---------- */

// Checks one text field. Returns '', "required", "too_long" or "format"
function checkText(value, isRequired, maxLength, isValid) {
  if (value === '') {
    if (isRequired) {
      return 'required';
    }

    return '';
  }

  if (value.length > maxLength) {
    return 'too_long';
  }

  if (!isValid(value)) {
    return 'format';
  }

  return '';
}

// Checks the whole form. Returns the problems by field name (empty when all is fine)
function findProblems(booking) {
  const rules = shared.hubValidate;
  const problems = {};
  const isForMe = booking.forWhom === 'me';
  const isForOther = booking.forWhom === 'other';

  if (!languages.includes(booking.language)) {
    problems.language = 'format';
  }

  if (booking.event === '') {
    problems.event = 'required';
  }

  if (booking.date === '') {
    problems.date = 'required';
  }

  if (!isForMe && !isForOther) {
    problems.forWhom = 'required';
  }

  const nameProblem = checkText(booking.name, true, longest.name, rules.isValidName);

  if (nameProblem !== '') {
    problems.name = nameProblem;
  }

  // The person's email: required when booking for yourself, optional for someone else
  const emailProblem = checkText(booking.email, isForMe, longest.email, rules.isValidEmail);

  if (emailProblem !== '') {
    problems.email = emailProblem;
  }

  const phoneProblem = checkText(booking.phone, false, longest.phone, rules.isValidPhone);

  if (phoneProblem !== '') {
    problems.phone = phoneProblem;
  }

  // The booker's email: only used when booking for someone else
  if (isForOther) {
    const bookerProblem = checkText(booking.bookerEmail, true, longest.email, rules.isValidEmail);

    if (bookerProblem !== '') {
      problems.bookerEmail = bookerProblem;
    }
  }

  if (!booking.privacyAccepted) {
    problems.privacyAccepted = 'required';
  }

  if (!booking.dataAccepted) {
    problems.dataAccepted = 'required';
  }

  return problems;
}

/* ---------- Checking the event and date ---------- */

// The session of the event on that date, or null when it cannot be booked
// (unknown event, no session on that day, already started or more than 8 weeks ahead)
function findSession(eventId, date) {
  const sessions = shared.hubData.upcomingSessions(daysAhead);

  for (const session of sessions) {
    if (session.event.id === eventId && session.date === date) {
      return session;
    }
  }

  return null;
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
    privacyAccepted: readTick(body.privacyAccepted),
    dataAccepted: readTick(body.dataAccepted),
    newsletter: readTick(body.newsletter)
  };

  // 1. Fields
  const problems = findProblems(booking);

  if (Object.keys(problems).length > 0) {
    response.status(400).json({ ok: false, error: 'invalid_fields', fields: problems });
    return;
  }

  // 2. Event and date
  const session = findSession(booking.event, booking.date);

  if (session === null) {
    response.status(400).json({ ok: false, error: 'session_not_available' });
    return;
  }

  if (session.left === 0) {
    response.status(409).json({ ok: false, error: 'session_full' });
    return;
  }

  // 3. Double booking
  if (isAlreadyBooked(booking)) {
    response.status(409).json({ ok: false, error: 'duplicate' });
    return;
  }

  // 4. Save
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

  // The cancellation token is not sent back: it only goes to the visitor's email (next step)
  response.status(201).json({ ok: true, reference: reference });
});

module.exports = router;
