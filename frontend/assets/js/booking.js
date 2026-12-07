/* =========================================================
   booking.js – Booking page (three steps)
   1 Event: the event and date. Coming from the Events page
     (?event=chair-yoga&date=2026-12-11) they are shown as a summary
     with a Change button; otherwise they are chosen from two lists.
   2 Who is coming: for me, or for someone else. For someone else
     only their details and the booker's email are asked (PR7).
   3 Check and confirm: everything on one screen with Change buttons
     and the consent boxes. When the same person is already booked
     for the same event and date, the server refuses it (NFR15).
   Fields are checked when the visitor leaves them and when Next or
   Confirm is pressed: required fields must not be empty, and names,
   emails and phone numbers must have the right format (validate.js). Errors show under the
   field and in a summary at the top that links to each field.
   Back keeps every answer (NFR14). The answers are kept in session
   storage only, so they are gone when the browser is closed (PR6).
   A reload or Back restores the whole booking; opening the page again
   from a link starts a new booking but keeps the personal details.
   Confirm sends the booking to the back end (POST /api/bookings),
   which saves it and answers with the reference
   number. While waiting, the button shows a spinner and "Booking…"
   and cannot be pressed twice. When something goes wrong (no
   connection, no answer after 15 seconds, already booked, server
   problem) a message says what happened and what to
   do, and everything that was filled in stays (NFR14).
   ========================================================= */
(function () {
  const form = document.querySelector('[data-booking]');

  if (!form || !window.HubData || !window.HubFormat || !window.HubValidate) {
    return;
  }

  const data = window.HubData;
  const format = window.HubFormat;
  const text = form.dataset;
  const lang = form.dataset.lang;

  // Keys for session storage
  const progressKey = 'hubBookingProgress';
  const lastBookingKey = 'hubLastBooking';

  // How far ahead dates can be chosen
  const daysAhead = 56;

  /* ---------- Parts of the page ---------- */

  const steps = Array.from(form.querySelectorAll('[data-step]'));
  const stepMarkers = Array.from(form.querySelectorAll('[data-step-marker]'));
  const stepCount = form.querySelector('[data-step-count]');
  const summary = form.querySelector('[data-error-summary]');
  const summaryList = form.querySelector('[data-error-list]');

  const chosen = form.querySelector('[data-chosen]');
  const chosenName = form.querySelector('[data-chosen-name]');
  const changeButton = form.querySelector('[data-change-event]');
  const choose = form.querySelector('[data-choose]');
  const eventSelect = form.querySelector('[data-event-select]');
  const dateSelect = form.querySelector('[data-date-select]');

  const radioGroup = form.querySelector('[data-radio-group]');
  const radios = Array.from(radioGroup.querySelectorAll('input[type="radio"]'));
  const forGroups = Array.from(form.querySelectorAll('[data-for-group]'));

  const sendError = form.querySelector('[data-send-error]');
  const sendErrorText = form.querySelector('[data-send-error-text]');
  const sendingStatus = form.querySelector('[data-sending-status]');
  const confirmButton = form.querySelector('[data-confirm]');
  const confirmSpinner = form.querySelector('[data-confirm-spinner]');
  const confirmText = form.querySelector('[data-confirm-text]');
  const confirmLabel = confirmText.textContent;

  let currentStep = 1;

  // The form needs JavaScript, so it is only shown now
  form.hidden = false;

  /* ---------- Dates ---------- */

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  const today = startOfDay(new Date());

  /* ---------- Services and their sessions ---------- */

  function findService(id) {
    for (let index = 0; index < data.events.length; index++) {
      if (data.events[index].id === id) {
        return data.events[index];
      }
    }

    return null;
  }

  // Every session of a service in the coming weeks (not the past ones)
  function getSessions(service) {
    const sessions = [];

    if (service === null || service.day === null) {
      return sessions;
    }

    for (let offset = 0; offset <= daysAhead; offset++) {
      const date = addDays(today, offset);

      if (date.getDay() !== service.day) {
        continue;
      }

      const daySessions = data.sessionsOnDate(date);

      daySessions.forEach(function (session) {
        if (session.event.id === service.id && !session.isPast) {
          sessions.push(session);
        }
      });
    }

    return sessions;
  }

  function findSession(serviceId, isoDate) {
    const sessions = getSessions(findService(serviceId));

    for (let index = 0; index < sessions.length; index++) {
      if (sessions[index].date === isoDate) {
        return sessions[index];
      }
    }

    return null;
  }

  /* ---------- Step 1: the two lists ---------- */

  // Services that have sessions, in name order
  function fillEventList() {
    const services = data.events.filter(function (service) {
      return service.day !== null;
    });

    services.sort(function (a, b) {
      return a.title[lang].localeCompare(b.title[lang], lang);
    });

    services.forEach(function (service) {
      const option = document.createElement('option');

      option.value = service.id;
      option.textContent = service.title[lang];
      eventSelect.appendChild(option);
    });
  }

  // Dates of the chosen service; booked out dates are shown but cannot be chosen
  function fillDateList() {
    const service = findService(eventSelect.value);

    dateSelect.innerHTML = '';

    const firstOption = document.createElement('option');

    firstOption.value = '';

    if (service === null) {
      firstOption.textContent = text.textChooseEventFirst;
      dateSelect.appendChild(firstOption);
      dateSelect.disabled = true;
      return;
    }

    firstOption.textContent = text.textChooseDate;
    dateSelect.appendChild(firstOption);
    dateSelect.disabled = false;

    getSessions(service).forEach(function (session) {
      const option = document.createElement('option');

      option.value = session.date;
      option.textContent = format.formatDate(session.start, lang);

      if (session.left === 0) {
        option.disabled = true;
        option.textContent = option.textContent + ' – ' + text.textBookedOut;
      }

      dateSelect.appendChild(option);
    });
  }

  eventSelect.addEventListener('change', function () {
    fillDateList();
    saveProgress();
  });

  /* ---------- Step 1: summary of the chosen event ---------- */

  function setReview(key, value) {
    const element = form.querySelector('[data-review="' + key + '"]');

    element.textContent = value;
  }

  function showChosen(session) {
    chosenName.textContent = session.event.title[lang];
    setReview('chosen-when', format.formatDate(session.start, lang));
    setReview('chosen-place', data.places[session.event.place][lang]);
    setReview('chosen-places', text.textAvailable);

    chosen.hidden = false;
    choose.hidden = true;
  }

  function showChooseLists() {
    chosen.hidden = true;
    choose.hidden = false;
  }

  changeButton.addEventListener('click', function () {
    showChooseLists();
    eventSelect.focus();
  });

  /* ---------- Step 2: for me or for someone else ---------- */

  function getChosenRadio() {
    for (let index = 0; index < radios.length; index++) {
      if (radios[index].checked) {
        return radios[index].value;
      }
    }

    return '';
  }

  // Shows only the fields for the chosen answer
  function updateForGroups() {
    const chosenValue = getChosenRadio();

    forGroups.forEach(function (group) {
      group.hidden = group.dataset.forGroup !== chosenValue;
    });
  }

  radios.forEach(function (radio) {
    radio.addEventListener('change', function () {
      updateForGroups();
      clearRadioError();
      saveProgress();
    });
  });

  /* ---------- Checking fields ---------- */

  // Fields of a step that are checked: required ones and optional ones
  // with a format, e.g. the phone. Fields in hidden parts are skipped.
  function getCheckedFields(step) {
    const fields = Array.from(step.querySelectorAll('[required], [data-format]'));

    return fields.filter(function (field) {
      return field.closest('[hidden]') === null;
    });
  }

  // Links the field to its hint and, when shown, its error message
  function setDescribedBy(field, withError) {
    const ids = [];
    const hint = document.getElementById(field.id + '-hint');

    if (hint) {
      ids.push(hint.id);
    }

    if (withError) {
      ids.push(field.id + '-error');
    }

    if (ids.length > 0) {
      field.setAttribute('aria-describedby', ids.join(' '));
    } else {
      field.removeAttribute('aria-describedby');
    }
  }

  function showError(field, message) {
    const error = document.getElementById(field.id + '-error');

    error.querySelector('span').textContent = message;
    error.hidden = false;
    field.setAttribute('aria-invalid', 'true');
    setDescribedBy(field, true);
  }

  function clearError(field) {
    const error = document.getElementById(field.id + '-error');

    error.hidden = true;
    field.removeAttribute('aria-invalid');
    setDescribedBy(field, false);
  }

  // Returns true when the field is filled in correctly
  function checkField(field) {
    const problem = window.HubValidate.getProblem(field);

    if (problem !== '') {
      showError(field, problem);
      return false;
    }

    clearError(field);
    return true;
  }

  // The "for me / someone else" question is a group of two radio buttons
  function showRadioError() {
    const error = document.getElementById(radioGroup.id + '-error');

    error.querySelector('span').textContent = radioGroup.dataset.error;
    error.hidden = false;

    radios.forEach(function (radio) {
      radio.setAttribute('aria-invalid', 'true');
      radio.setAttribute('aria-describedby', radioGroup.id + '-error');
    });
  }

  function clearRadioError() {
    const error = document.getElementById(radioGroup.id + '-error');

    error.hidden = true;

    radios.forEach(function (radio) {
      radio.removeAttribute('aria-invalid');
      radio.removeAttribute('aria-describedby');
    });
  }

  // If the visitor leaves a field by clicking something (Next, a
  // checkbox, another field), the check waits until the click has ended.
  // Otherwise an error appearing under the field would push the rest of
  // the form down, and the click would land in the wrong place.
  let isPointerDown = false;
  const waitingFields = [];

  document.addEventListener('pointerdown', function () {
    isPointerDown = true;
  });

  document.addEventListener('pointerup', function () {
    window.setTimeout(function () {
      isPointerDown = false;

      waitingFields.splice(0).forEach(function (field) {
        checkField(field);
      });
    }, 0);
  });

  // A field is checked when the visitor leaves it, but only after they
  // typed or chose something, so moving through with Tab shows no errors
  form.querySelectorAll('[required], [data-format]').forEach(function (field) {
    function onChange() {
      field.dataset.touched = 'true';

      // Remove the error as soon as the field is filled in correctly
      if (field.getAttribute('aria-invalid') === 'true' && window.HubValidate.getProblem(field) === '') {
        clearError(field);
      }
    }

    field.addEventListener('input', onChange);
    field.addEventListener('change', onChange);

    field.addEventListener('blur', function () {
      if (field.dataset.touched !== 'true') {
        return;
      }

      if (isPointerDown) {
        waitingFields.push(field);
      } else {
        checkField(field);
      }
    });
  });

  /* ---------- Error summary ---------- */

  // In the summary, a format error starts with the name of the field,
  // e.g. "Their email address: Enter an email address…", so two email
  // fields with the same problem can be told apart
  function describeProblem(field, problem) {
    const label = document.querySelector('label[for="' + field.id + '"]');

    if (!label || problem !== field.dataset.errorFormat) {
      return problem;
    }

    const fieldName = label.childNodes[0].textContent.trim();

    return fieldName + ': ' + problem;
  }


  // One link per problem; the link moves straight into the field
  function addSummaryLink(label, target) {
    const item = document.createElement('li');
    const fieldLink = document.createElement('a');

    fieldLink.href = '#' + target.id;
    fieldLink.textContent = label;

    fieldLink.addEventListener('click', function (event) {
      event.preventDefault();
      target.focus();
    });

    item.appendChild(fieldLink);
    summaryList.appendChild(item);
  }

  // Checks the current step; returns true when nothing is missing
  function checkStep(step) {
    let isComplete = true;

    summaryList.innerHTML = '';

    if (step.contains(radioGroup) && getChosenRadio() === '') {
      showRadioError();
      addSummaryLink(radioGroup.dataset.error, radios[0]);
      isComplete = false;
    }

    getCheckedFields(step).forEach(function (field) {
      const isCorrect = checkField(field);

      if (!isCorrect) {
        addSummaryLink(describeProblem(field, window.HubValidate.getProblem(field)), field);
        isComplete = false;
      }
    });

    if (isComplete) {
      summary.hidden = true;
    } else {
      summary.hidden = false;
      summary.focus();
    }

    return isComplete;
  }

  /* ---------- Moving between steps ---------- */

  function updateProgress() {
    stepCount.textContent = text.textStepOf.replace('{n}', currentStep);

    stepMarkers.forEach(function (marker) {
      const number = Number(marker.dataset.stepMarker);
      const state = marker.querySelector('[data-step-state]');

      marker.classList.remove('is-done');
      marker.removeAttribute('aria-current');
      state.textContent = '';

      if (number < currentStep) {
        marker.classList.add('is-done');
        state.textContent = ' (' + text.textDone + ')';
      } else if (number === currentStep) {
        marker.setAttribute('aria-current', 'step');
        state.textContent = ' (' + text.textCurrent + ')';
      }
    });
  }

  function goToStep(number) {
    currentStep = number;
    summary.hidden = true;
    hideSendError();

    steps.forEach(function (step) {
      step.hidden = Number(step.dataset.step) !== number;
    });

    if (number === 3) {
      fillReview();
    }

    updateProgress();
    saveProgress();

    // Start reading at the heading of the new step
    const heading = form.querySelector('#booking-step-' + number);

    form.scrollIntoView({ block: 'start' });
    heading.focus();
  }

  // Next: check the fields of this step, then show the next step
  function goNext() {
    const step = steps[currentStep - 1];

    if (checkStep(step)) {
      goToStep(currentStep + 1);
    }
  }

  form.querySelectorAll('[data-next]').forEach(function (button) {
    button.addEventListener('click', goNext);
  });

  // Back never clears what was filled in (NFR14)
  form.querySelectorAll('[data-back]').forEach(function (button) {
    button.addEventListener('click', function () {
      goToStep(currentStep - 1);
    });
  });

  // "Change" buttons on the check step
  form.querySelectorAll('[data-go-step]').forEach(function (button) {
    button.addEventListener('click', function () {
      const number = Number(button.dataset.goStep);

      if (number === 1) {
        showChooseLists();
      }

      goToStep(number);
    });
  });

  /* ---------- Step 3: check everything ---------- */

  function getValue(id) {
    return document.getElementById(id).value.trim();
  }

  // Shows the value, or "Not given" for an empty optional field
  function valueOrNotGiven(value) {
    if (value === '') {
      return text.textNotGiven;
    }

    return value;
  }

  function fillReview() {
    const session = findSession(eventSelect.value, dateSelect.value);
    const bookerRow = form.querySelector('[data-review-row="booker-email"]');

    if (session !== null) {
      setReview('event', session.event.title[lang]);
      setReview('when', format.formatDate(session.start, lang));
      setReview('place', data.places[session.event.place][lang]);
    }

    if (getChosenRadio() === 'me') {
      setReview('for', text.textForMe);
      setReview('name', getValue('booking-me-name'));
      setReview('email', getValue('booking-me-email'));
      setReview('phone', valueOrNotGiven(getValue('booking-me-phone')));
      bookerRow.hidden = true;
    } else {
      setReview('for', text.textForOther);
      setReview('name', getValue('booking-other-name'));
      setReview('email', valueOrNotGiven(getValue('booking-other-email')));
      setReview('phone', valueOrNotGiven(getValue('booking-other-phone')));
      setReview('booker-email', getValue('booking-booker-email'));
      bookerRow.hidden = false;
    }
  }

  /* ---------- Session storage (PR6) ---------- */

  function readStorage(key) {
    try {
      const value = window.sessionStorage.getItem(key);

      if (value === null) {
        return null;
      }

      return JSON.parse(value);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // Storage can be turned off; the booking still works without it
    }
  }

  function removeStorage(key) {
    try {
      window.sessionStorage.removeItem(key);
    } catch (error) {
      // Nothing to remove
    }
  }

  // Saves the answers (not the consent boxes, which are asked each time)
  function saveProgress() {
    const fields = {};

    form.querySelectorAll('input[data-save]:not([type="radio"])').forEach(function (field) {
      fields[field.id] = field.value;
    });

    writeStorage(progressKey, {
      step: currentStep,
      event: eventSelect.value,
      date: dateSelect.value,
      for: getChosenRadio(),
      fields: fields
    });
  }

  form.querySelectorAll('input[data-save]:not([type="radio"])').forEach(function (field) {
    field.addEventListener('input', saveProgress);
  });

  dateSelect.addEventListener('change', saveProgress);

  /* ---------- Confirm: sending the booking to the server ---------- */

  // Address of the back end (the same server that shows the website)
  const bookingsUrl = '/api/bookings';

  // How long to wait for an answer before saying something is wrong
  const waitLimit = 15000;

  let isSending = false;

  // Loading state: spinner, "Booking…", a message for screen readers,
  // and the button cannot start a second booking while the first is on its way
  function setSending(isOn) {
    isSending = isOn;
    confirmSpinner.hidden = !isOn;

    if (isOn) {
      confirmText.textContent = text.textSending;
      confirmButton.setAttribute('aria-disabled', 'true');
      sendingStatus.textContent = text.textSendingStatus;
    } else {
      confirmText.textContent = confirmLabel;
      confirmButton.removeAttribute('aria-disabled');
      sendingStatus.textContent = '';
    }
  }

  function hideSendError() {
    sendError.hidden = true;
    sendErrorText.textContent = '';
  }

  // Shows the problem above the buttons and moves the screen reader to it
  function showSendError(message) {
    sendErrorText.textContent = message;
    sendError.hidden = false;
    sendError.focus();
  }

  // What is sent to the server: the answers of the chosen person group
  function buildRequest() {
    const request = {
      language: lang,
      event: eventSelect.value,
      date: dateSelect.value,
      forWhom: getChosenRadio(),
      name: '',
      email: '',
      phone: '',
      bookerEmail: '',
      privacyAccepted: document.getElementById('booking-privacy').checked,
      dataAccepted: document.getElementById('booking-data').checked,
      newsletter: document.getElementById('booking-newsletter').checked
    };

    if (request.forWhom === 'me') {
      request.name = getValue('booking-me-name');
      request.email = getValue('booking-me-email');
      request.phone = getValue('booking-me-phone');
    } else {
      request.name = getValue('booking-other-name');
      request.email = getValue('booking-other-email');
      request.phone = getValue('booking-other-phone');
      request.bookerEmail = getValue('booking-booker-email');
    }

    return request;
  }

  // Sends the booking and returns what happened:
  // { result: 'booked', reference } or { result: 'problem', error }
  async function sendBooking(request) {
    // Opened straight from the files: there is no server to send to
    if (window.location.protocol === 'file:') {
      return { result: 'problem', error: 'unavailable' };
    }

    const controller = new AbortController();
    const timer = window.setTimeout(function () {
      controller.abort();
    }, waitLimit);

    let response;

    try {
      response = await fetch(bookingsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: controller.signal
      });
    } catch (error) {
      window.clearTimeout(timer);

      if (error.name === 'AbortError') {
        return { result: 'problem', error: 'timeout' };
      }

      return { result: 'problem', error: 'network' };
    }

    window.clearTimeout(timer);

    // A page server without the back end (e.g. Live Server) answers with HTML, not JSON
    const contentType = response.headers.get('Content-Type') || '';

    if (!contentType.includes('application/json')) {
      if (response.status >= 500) {
        return { result: 'problem', error: 'server_error' };
      }

      return { result: 'problem', error: 'unavailable' };
    }

    let answer;

    try {
      answer = await response.json();
    } catch (error) {
      return { result: 'problem', error: 'server_error' };
    }

    if (answer.ok === true) {
      return { result: 'booked', reference: answer.reference };
    }

    return { result: 'problem', error: answer.error };
  }

  // The message for each problem the server or the connection can have
  function getErrorMessage(error) {
    if (error === 'network') {
      return text.textErrorNetwork;
    }

    if (error === 'timeout') {
      return text.textErrorTimeout;
    }

    if (error === 'unavailable') {
      return text.textErrorUnavailable;
    }

    if (error === 'duplicate') {
      return text.textErrorDuplicate;
    }

    return text.textErrorServer;
  }

  // Saved for the confirmation page
  function rememberBooking(request, reference) {
    const booking = {
      reference: reference,
      event: request.event,
      date: request.date,
      forMe: request.forWhom === 'me',
      name: request.name,
      email: request.email,
      newsletter: request.newsletter
    };

    if (request.forWhom === 'other') {
      booking.bookerEmail = request.bookerEmail;
    }

    writeStorage(lastBookingKey, booking);
    removeStorage(progressKey);
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();

    // A booking is already on its way
    if (isSending) {
      return;
    }

    // Enter in a field of step 1 or 2 also submits the form:
    // it works like Next there, so nothing is sent before the last step
    if (currentStep < steps.length) {
      goNext();
      return;
    }

    hideSendError();

    if (!checkStep(steps[2])) {
      return;
    }

    const request = buildRequest();

    setSending(true);

    const outcome = await sendBooking(request);

    if (outcome.result === 'booked') {
      rememberBooking(request, outcome.reference);

      let url = text.confirmationUrl + '?ref=' + encodeURIComponent(outcome.reference);

      if (window.HubLinks) {
        url = window.HubLinks.addIndex(url);
      }

      window.location.href = url;
      return;
    }

    setSending(false);
    showSendError(getErrorMessage(outcome.error));
  });

  /* ---------- Start ---------- */

  fillEventList();

  const saved = readStorage(progressKey);
  const params = new URLSearchParams(window.location.search);

  // Was the page reloaded or reached with Back / Forward? Then the
  // visitor is coming back to the same booking, so everything is restored.
  // When the page is opened again from a link (e.g. "Book now"), it is a
  // new booking: only the personal details are kept, so they do not have
  // to be typed again, and the event, date and step start fresh.
  let isReturning = false;
  const navigation = performance.getEntriesByType('navigation')[0];

  if (navigation && (navigation.type === 'reload' || navigation.type === 'back_forward')) {
    isReturning = true;
  }
  const linkEvent = params.get('event');
  const linkDate = params.get('date');
  let startStep = 1;

  // Answers saved earlier in this browser session
  if (saved !== null) {
    Object.keys(saved.fields || {}).forEach(function (id) {
      const field = document.getElementById(id);

      if (field) {
        field.value = saved.fields[id];
      }
    });

    radios.forEach(function (radio) {
      radio.checked = radio.value === saved.for;
    });

    if (isReturning && findService(saved.event) !== null) {
      eventSelect.value = saved.event;
    }

    if (isReturning) {
      startStep = saved.step || 1;
    }
  }

  // An event chosen on the Events page replaces the saved one
  if (findService(linkEvent) !== null) {
    eventSelect.value = linkEvent;

    if (saved === null || saved.event !== linkEvent || saved.date !== linkDate) {
      startStep = 1;
    }
  }

  fillDateList();

  let dateToChoose = '';

  if (findService(linkEvent) !== null && linkDate !== null) {
    dateToChoose = linkDate;
  } else if (isReturning && saved !== null && saved.event === eventSelect.value) {
    dateToChoose = saved.date;
  }

  // Only a date that is in the list and not booked out can be chosen
  const dateOption = Array.from(dateSelect.options).find(function (option) {
    return option.value === dateToChoose && option.value !== '' && !option.disabled;
  });

  if (dateOption) {
    dateSelect.value = dateToChoose;
  }

  // The date from the Events page filled up in the meantime: say so
  const isLinkDateFull = Array.from(dateSelect.options).some(function (option) {
    return option.value === linkDate && option.disabled;
  });

  if (findService(linkEvent) !== null && isLinkDateFull) {
    form.querySelector('[data-link-full]').hidden = false;
  }

  // With both chosen, step 1 shows a summary with a Change button
  const chosenSession = findSession(eventSelect.value, dateSelect.value);

  if (chosenSession !== null && chosenSession.left > 0) {
    showChosen(chosenSession);
  } else {
    showChooseLists();
    startStep = 1;
  }

  updateForGroups();

  // Steps 2 and 3 only open again when the answers they need are there
  if (startStep === 3 && getChosenRadio() === '') {
    startStep = 2;
  }

  currentStep = startStep;

  steps.forEach(function (step) {
    step.hidden = Number(step.dataset.step) !== currentStep;
  });

  if (currentStep === 3) {
    fillReview();
  }

  updateProgress();
})();
