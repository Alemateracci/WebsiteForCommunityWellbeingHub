/* =========================================================
   cancel.js – Cancellation page
   The visitor opens this page from the cancellation link in the
   booking email, so nothing has to be typed:
   - shows the booking from the link (?event=chair-yoga&date=2026-12-11),
     using the service data in mock-data.js
   - "Yes, cancel my booking" shows that the booking is cancelled
   - "No, keep my booking" is a normal link to the home page
   Prototype: later the back end finds the booking from the link,
   cancels it and sends the confirmation email.
   ========================================================= */
(function () {
  const page = document.querySelector('[data-cancel]');

  if (!page) {
    return;
  }

  const lang = page.dataset.lang;

  const question = page.querySelector('[data-cancel-question]');
  const details = page.querySelector('[data-cancel-details]');
  const eventName = page.querySelector('[data-cancel-event]');
  const eventWhen = page.querySelector('[data-cancel-when]');
  const eventPlace = page.querySelector('[data-cancel-place]');
  const yesButton = page.querySelector('[data-cancel-yes]');
  const done = page.querySelector('[data-cancel-done]');
  const doneTitle = done.querySelector('h2');

  // The question needs JavaScript, so it is only shown now
  question.hidden = false;

  /* ---------- The booking from the link ---------- */

  function findService(id) {
    if (!window.HubData) {
      return null;
    }

    const services = window.HubData.events;

    for (let index = 0; index < services.length; index++) {
      if (services[index].id === id) {
        return services[index];
      }
    }

    return null;
  }

  // "2026-12-11" and "10:00" -> a date, or null when it is not a real date
  function buildStart(isoDate, time) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate || '');

    if (!match) {
      return null;
    }

    const timeParts = time.split(':');
    const start = new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3]),
      Number(timeParts[0]),
      Number(timeParts[1])
    );

    if (window.HubData.toIsoDate(start) !== isoDate) {
      return null;
    }

    return start;
  }

  function showBooking() {
    const params = new URLSearchParams(window.location.search);
    const service = findService(params.get('event'));

    // Without details in the link only the question is shown
    if (service === null || service.day === null || !window.HubFormat) {
      return;
    }

    const start = buildStart(params.get('date'), service.time);

    if (start === null) {
      return;
    }

    eventName.textContent = service.title[lang];
    eventWhen.textContent = window.HubFormat.formatDate(start, lang);
    eventPlace.textContent = window.HubData.places[service.place][lang];
    details.hidden = false;
  }

  showBooking();

  /* ---------- Yes: cancel the booking ---------- */

  yesButton.addEventListener('click', function () {
    // Later: send the cancellation to the back end here and wait for its answer
    question.hidden = true;
    done.hidden = false;

    // Move focus to the message so screen reader users hear it straight away
    doneTitle.focus();
  });
})();
