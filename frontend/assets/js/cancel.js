/* =========================================================
   cancel.js – Cancellation page
   The visitor opens this page from the cancellation link in the
   booking email (?token=…), so nothing has to be typed:
   1 The booking is loaded from the back end with the token
     (GET /api/bookings/cancel) and its event, date and place are
     shown with the question (names come from mock-data.js).
   2 "Yes, cancel my booking" cancels it (POST /api/bookings/cancel):
     while waiting the button shows a spinner and "Cancelling…",
     then the "booking cancelled" card is shown and the back end
     sends the cancellation email.
   3 "No, keep my booking" is a normal link to the home page.
   Problems: a wrong link (404) or a booking that is already
   cancelled (409) replace the question with a short message; no
   connection or a server problem (500) shows a message with a way
   forward. The phone number is always given as another way.
   ========================================================= */
(function () {
  const page = document.querySelector('[data-cancel]');

  if (!page) {
    return;
  }

  const lang = page.dataset.lang;
  const text = page.dataset;

  // Address of the back end and how long to wait for an answer
  const cancelUrl = '/api/bookings/cancel';
  const waitLimit = 15000;

  const loading = page.querySelector('[data-cancel-loading]');
  const question = page.querySelector('[data-cancel-question]');
  const questionTitle = question.querySelector('h2');
  const eventName = page.querySelector('[data-cancel-event]');
  const eventWhen = page.querySelector('[data-cancel-when]');
  const eventPlace = page.querySelector('[data-cancel-place]');
  const sendError = page.querySelector('[data-cancel-error]');
  const status = page.querySelector('[data-cancel-status]');
  const yesButton = page.querySelector('[data-cancel-yes]');
  const yesSpinner = page.querySelector('[data-cancel-spinner]');
  const yesText = page.querySelector('[data-cancel-yes-text]');
  const yesLabel = yesText.textContent;
  const done = page.querySelector('[data-cancel-done]');
  const doneTitle = done.querySelector('h2');
  const problem = page.querySelector('[data-cancel-problem]');
  const problemTitle = page.querySelector('[data-cancel-problem-title]');
  const problemText = page.querySelector('[data-cancel-problem-text]');

  // The secret token from the link in the email
  const token = new URLSearchParams(window.location.search).get('token') || '';

  let isSending = false;

  /* ---------- Talking to the back end ---------- */

  // Sends a request and returns what happened:
  // { result: 'ok', booking } or { result: 'problem', error }
  async function askServer(url, options) {
    // Opened straight from the files: there is no server to ask
    if (window.location.protocol === 'file:') {
      return { result: 'problem', error: 'unavailable' };
    }

    const controller = new AbortController();
    const timer = window.setTimeout(function () {
      controller.abort();
    }, waitLimit);

    options.signal = controller.signal;

    let response;

    try {
      response = await fetch(url, options);
    } catch (error) {
      window.clearTimeout(timer);
      return { result: 'problem', error: 'network' };
    }

    window.clearTimeout(timer);

    // A page server without the back end (e.g. Live Server) answers with HTML, not JSON
    const contentType = response.headers.get('Content-Type') || '';

    if (!contentType.includes('application/json')) {
      return { result: 'problem', error: 'unavailable' };
    }

    let answer;

    try {
      answer = await response.json();
    } catch (error) {
      return { result: 'problem', error: 'server_error' };
    }

    if (answer.ok === true) {
      return { result: 'ok', booking: answer.booking };
    }

    return { result: 'problem', error: answer.error };
  }

  /* ---------- What is shown ---------- */

  // The event, date and time, and place of the booking (from mock-data.js)
  function showBooking(booking) {
    let found = null;

    window.HubData.events.forEach(function (event) {
      if (event.id === booking.event) {
        found = event;
      }
    });

    if (found !== null) {
      const start = new Date(booking.date + 'T' + found.time);

      eventName.textContent = found.title[lang];
      eventWhen.textContent = window.HubFormat.formatDate(start, lang);
      eventPlace.textContent = window.HubData.places[found.place][lang];
    }

    loading.hidden = true;
    question.hidden = false;
  }

  // Replaces the question with a message: wrong link, already cancelled or not loaded
  function showProblem(error) {
    if (error === 'not_found') {
      problemTitle.textContent = text.textNotFoundTitle;
      problemText.textContent = text.textNotFound;
    } else if (error === 'already_cancelled') {
      problemTitle.textContent = text.textAlreadyTitle;
      problemText.textContent = text.textAlready;
    } else {
      problemTitle.textContent = text.textLoadErrorTitle;
      problemText.textContent = text.textLoadError;
    }

    loading.hidden = true;
    question.hidden = true;
    problem.hidden = false;

    // Move focus to the message so screen reader users hear it straight away
    problemTitle.focus();
  }

  // Loading state of the Yes button: spinner, "Cancelling…" and a message for screen readers
  function setSending(isOn) {
    isSending = isOn;
    yesSpinner.hidden = !isOn;

    if (isOn) {
      yesText.textContent = text.textCancelling;
      yesButton.setAttribute('aria-disabled', 'true');
      status.textContent = text.textCancellingStatus;
    } else {
      yesText.textContent = yesLabel;
      yesButton.removeAttribute('aria-disabled');
      status.textContent = '';
    }
  }

  /* ---------- 1 Load the booking from the link ---------- */

  async function loadBooking() {
    // A link without a token cannot be a real cancellation link
    if (token === '') {
      showProblem('not_found');
      return;
    }

    loading.hidden = false;

    const outcome = await askServer(cancelUrl + '?token=' + encodeURIComponent(token), {
      method: 'GET'
    });

    if (outcome.result === 'ok') {
      showBooking(outcome.booking);
      questionTitle.focus();
      return;
    }

    showProblem(outcome.error);
  }

  loadBooking();

  /* ---------- 2 Yes: cancel the booking ---------- */

  yesButton.addEventListener('click', async function () {
    // The booking is already being cancelled
    if (isSending) {
      return;
    }

    sendError.hidden = true;
    setSending(true);

    const outcome = await askServer(cancelUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: token })
    });

    setSending(false);

    if (outcome.result === 'ok') {
      question.hidden = true;
      done.hidden = false;

      // Move focus to the message so screen reader users hear it straight away
      doneTitle.focus();
      return;
    }

    // Cancelled meanwhile (e.g. in another tab) or the booking is gone
    if (outcome.error === 'already_cancelled' || outcome.error === 'not_found') {
      showProblem(outcome.error);
      return;
    }

    // No connection or a server problem: stay on the question so Yes can be pressed again
    sendError.hidden = false;
    sendError.focus();
  });
})();
