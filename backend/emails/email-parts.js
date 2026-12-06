/*
  Email parts – shared by every email of the Hub
  Purpose: the pieces that the booking confirmation and the cancellation email both use,
  so they look the same and the Hub details are written only once:
  - the Hub details (name, phone, email, address)
  - fill() and escapeHtml() for putting values into texts and HTML
  - the event name, date, time and place in the right language (from mock-data.js and format.js)
  - who gets the email (the person, or the booker with the person in copy)
  - the HTML frame: Hub name, heading, details table and footer, with inline styles
    because email programs ignore style sheets
*/

const shared = require('../shared');

/* ---------- Hub details ---------- */

const hub = {
  name: 'Community Wellbeing Hub',
  phone: '+48 71 123 45 67',
  email: 'hello@wellbeinghub.example',
  address: 'ul. Przykładowa 12, 50-001 Wrocław'
};

// Folder of the cancellation and events pages in each language
const folders = {
  cancel: {
    en: 'cancel',
    pl: 'anulowanie',
    uk: 'skasuvannia'
  },
  events: {
    en: 'events',
    pl: 'wydarzenia',
    uk: 'podii'
  }
};

/* ---------- Small helpers ---------- */

// Puts values into a text: fill('Hello {name}', { name: 'Anna' }) → 'Hello Anna'
function fill(text, values) {
  let result = text;

  for (const key of Object.keys(values)) {
    result = result.split('{' + key + '}').join(values[key]);
  }

  return result;
}

// Makes text safe to put inside HTML (so < or & in a value is shown, not read as code)
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Address of the website, used for the links in the emails
function getSiteUrl() {
  if (process.env.SITE_URL) {
    return process.env.SITE_URL.replace(/\/+$/, '');
  }

  let port = 3000;

  if (process.env.PORT) {
    port = Number(process.env.PORT);
  }

  return 'http://localhost:' + port;
}

// Address of a page of the website, e.g. getPageUrl('cancel', 'pl') → …/frontend/pl/anulowanie/
function getPageUrl(page, language) {
  return getSiteUrl() + '/frontend/' + language + '/' + folders[page][language] + '/';
}

/* ---------- The event ---------- */

// The event from mock-data.js and its start time, or null when the event is not there
function findEvent(eventId, date) {
  for (const event of shared.hubData.events) {
    if (event.id === eventId) {
      return {
        event: event,
        start: new Date(date + 'T' + event.time)
      };
    }
  }

  return null;
}

// Event name, dates, time and place in the language of the email
// minutesText: e.g. '{minutes} minutes'
function describeEvent(found, language, minutesText) {
  const event = found.event;
  const longDate = shared.hubFormat.formatLongDay(found.start, language);

  // Polish and Ukrainian write the day in lower case in the middle of a sentence ("środa, 9 grudnia")
  let subjectDate = longDate;

  if (language !== 'en') {
    subjectDate = longDate.charAt(0).toLowerCase() + longDate.slice(1);
  }

  return {
    title: event.title[language],
    longDate: longDate,
    subjectDate: subjectDate,
    time: event.time + ' (' + fill(minutesText, { minutes: event.length }) + ')',
    place: shared.hubData.places[event.place][language] + ', ' + hub.address
  };
}

/* ---------- Who gets the email ---------- */

// booking: { forWhom, email, bookerEmail }
// Booking for yourself: to the person. For someone else: to the booker,
// and the person in copy (Cc) when their email was given.
function getRecipients(booking) {
  if (booking.forWhom === 'other') {
    let cc = '';

    if (booking.email) {
      cc = booking.email;
    }

    return { to: booking.bookerEmail, cc: cc };
  }

  return { to: booking.email, cc: '' };
}

/* ---------- HTML frame ---------- */

// The details as table rows: [['Event', 'Chair Yoga'], …]
function buildRows(details) {
  let rows = '';

  for (const row of details) {
    rows = rows
      + '<tr>'
      + '<th scope="row" style="padding:8px 16px 8px 0;text-align:left;vertical-align:top;white-space:nowrap;border-bottom:1px solid #E4E8E7;">' + escapeHtml(row[0]) + '</th>'
      + '<td style="padding:8px 0;border-bottom:1px solid #E4E8E7;">' + escapeHtml(row[1]) + '</td>'
      + '</tr>';
  }

  return rows;
}

// A paragraph, a small heading or a button for the part after the details
function paragraph(text) {
  return '<p style="margin:0 0 16px;">' + escapeHtml(text) + '</p>';
}

function smallHeading(text) {
  return '<h2 style="margin:8px 0 8px;font-size:18px;">' + escapeHtml(text) + '</h2>';
}

function button(text, url) {
  return '<p style="margin:0 0 24px;"><a href="' + escapeHtml(url) + '" style="display:inline-block;padding:12px 20px;background:#0B5F59;color:#FFFFFF;font-weight:bold;text-decoration:none;border-radius:6px;">' + escapeHtml(text) + '</a></p>';
}

// The whole HTML email
// parts: { language, subject, heading, hello, intro, details, after (HTML), questions, footer }
function buildHtml(parts) {
  return ''
    + '<!DOCTYPE html>'
    + '<html lang="' + parts.language + '">'
    + '<head><meta charset="utf-8"><title>' + escapeHtml(parts.subject) + '</title></head>'
    + '<body style="margin:0;padding:24px;background:#F7F5F0;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1F2A2C;">'
    + '<div style="max-width:560px;margin:0 auto;padding:24px;background:#FFFFFF;border-radius:8px;">'
    + '<p style="margin:0 0 16px;font-weight:bold;color:#0B5F59;">' + escapeHtml(hub.name) + '</p>'
    + '<h1 style="margin:0 0 16px;font-size:24px;line-height:1.25;">' + escapeHtml(parts.heading) + '</h1>'
    + '<p style="margin:0 0 8px;">' + escapeHtml(parts.hello) + '</p>'
    + paragraph(parts.intro)
    + '<table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 16px;">' + buildRows(parts.details) + '</table>'
    + parts.after
    + '<p style="margin:0 0 24px;">' + escapeHtml(parts.questions) + '</p>'
    + '<p style="margin:0;padding-top:16px;border-top:1px solid #E4E8E7;font-size:14px;color:#5E6E71;">' + escapeHtml(hub.name) + ', ' + escapeHtml(hub.address) + '<br>' + escapeHtml(parts.footer) + '</p>'
    + '</div>'
    + '</body>'
    + '</html>';
}

// The details as plain text lines: 'Event: Chair Yoga'
function buildTextDetails(details) {
  const lines = [];

  for (const row of details) {
    lines.push(row[0] + ': ' + row[1]);
  }

  return lines;
}

module.exports = {
  hub: hub,
  fill: fill,
  escapeHtml: escapeHtml,
  getPageUrl: getPageUrl,
  findEvent: findEvent,
  describeEvent: describeEvent,
  getRecipients: getRecipients,
  paragraph: paragraph,
  smallHeading: smallHeading,
  button: button,
  buildHtml: buildHtml,
  buildTextDetails: buildTextDetails
};
