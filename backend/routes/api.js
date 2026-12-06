/*
  API routes – everything under /api
  Purpose: the addresses the front end talks to.
  Every answer is JSON in the same shape:
  - success: { ok: true, ...data }
  - problem: { ok: false, error: 'short_code' }
  The front end turns the error code into a message in the page language (EN, PL, UK),
  so the server never sends text that the visitor reads.
  Next steps add: POST /api/bookings, POST /api/bookings/cancel, POST /api/contact
*/

const express = require('express');
const db = require('../db');

const router = express.Router();

// Check that the server and the database are running
// (open http://localhost:3000/api/health in the browser)
router.get('/health', function (request, response) {
  const row = db.prepare('SELECT COUNT(*) AS total FROM bookings').get();

  response.json({
    ok: true,
    status: 'running',
    database: 'connected',
    bookings: row.total,
    time: new Date().toISOString()
  });
});

module.exports = router;
