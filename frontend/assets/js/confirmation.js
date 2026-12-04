/* =========================================================
   confirmation.js – Booking confirmation page
   Shows the booking that was just made in this browser: the
   reference number, the details, who the email was sent to and a
   link to cancel.
   The booking is read from session storage (saved by booking.js),
   so it is only there until the browser is closed (PR6). When it
   cannot be found, a short message with ways forward is shown.
   Prototype: the back end will store the booking and send the
   confirmation email later.
   ========================================================= */
(function () {
  const page = document.querySelector('[data-confirmation]');

  if (!page || !window.HubData || !window.HubFormat) {
    return;
  }

  const data = window.HubData;
  const format = window.HubFormat;
  const lang = page.dataset.lang;

  const found = page.querySelector('[data-confirm-found]');
  const missing = page.querySelector('[data-confirm-missing]');
  const emailList = page.querySelector('[data-confirm-emails]');
  const cancelLink = page.querySelector('[data-cancel-link]');

  /* ---------- Find the booking ---------- */

  function readBooking() {
    try {
      const value = window.sessionStorage.getItem('hubLastBooking');

      if (value === null) {
        return null;
      }

      return JSON.parse(value);
    } catch (error) {
      return null;
    }
  }

  function findService(id) {
    for (let index = 0; index < data.events.length; index++) {
      if (data.events[index].id === id) {
        return data.events[index];
      }
    }

    return null;
  }

  // "2026-12-11" and "10:00" -> the start of the session
  function buildStart(isoDate, time) {
    const dateParts = isoDate.split('-');
    const timeParts = time.split(':');

    return new Date(
      Number(dateParts[0]),
      Number(dateParts[1]) - 1,
      Number(dateParts[2]),
      Number(timeParts[0]),
      Number(timeParts[1])
    );
  }

  const params = new URLSearchParams(window.location.search);
  const booking = readBooking();
  let service = null;

  if (booking !== null) {
    service = findService(booking.event);
  }

  // The reference in the address must match the booking in this browser
  if (booking === null || service === null || booking.reference !== params.get('ref')) {
    missing.hidden = false;
    return;
  }

  const start = buildStart(booking.date, service.time);

  /* ---------- Show the booking ---------- */

  function setText(key, value) {
    page.querySelector('[data-confirm="' + key + '"]').textContent = value;
  }

  setText('reference', booking.reference);
  setText('event', service.title[lang]);
  setText('when', format.formatDate(start, lang));
  setText('place', data.places[service.place][lang]);
  setText('name', booking.name);
  setText('bring', service.bring[lang]);

  // The attendee's email (if given) and, when booking for someone else, the booker's
  const emails = [];

  if (booking.email) {
    emails.push(booking.email);
  }

  if (booking.bookerEmail) {
    emails.push(booking.bookerEmail);
  }

  emails.forEach(function (email) {
    const item = document.createElement('li');

    item.textContent = email;
    emailList.appendChild(item);
  });

  // Until the email exists, this link stands in for the link in the email
  let cancelUrl = page.dataset.cancelUrl + '?event=' + encodeURIComponent(service.id) + '&date=' + booking.date;

  if (window.HubLinks) {
    cancelUrl = window.HubLinks.addIndex(cancelUrl);
  }

  cancelLink.setAttribute('href', cancelUrl);

  found.hidden = false;
  found.querySelector('h2').focus();
})();
