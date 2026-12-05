/* =========================================================
   events.js – Events page
   Shows the events (sessions of the services) from the service data
   (window.HubData in mock-data.js) day by day, and lets
   visitors:
   - choose a day on the date strip (7 days, today in the middle;
     the arrows move a week back or forward), or on a month calendar
   - see the events of that day with place, cost, access and what
     to bring, whether places are available or it is booked out, and
     book a place (past events and full events cannot be booked)
   - search by words when Search is pressed; emptying the box shows
     every event again
   - press one or more type pills; a pressed pill shows an x and
     pressing it again removes just that type
   - open the filter box (closed at first) to choose types, a place,
     only events with free places and step-free access; each one in
     use shows as a pill with an x
   Coming from a service (?event=chair-yoga) shows the calendar with
   only that service, as a pill that can be removed. The address can
   also hold ?q=, ?category=, ?date=YYYY-MM-DD and ?view=calendar.
   The data stays in the front end; only bookings go to the back end.
   ========================================================= */
(function () {
  const tools = document.querySelector('[data-finder]');

  if (!tools) {
    return;
  }

  // Without the data there is nothing to show
  if (!window.HubData || !window.HubFormat) {
    return;
  }

  const data = window.HubData;
  const format = window.HubFormat;
  const text = tools.dataset;
  const lang = tools.dataset.lang;
  const bookingUrl = tools.dataset.bookingUrl;

  // How far back and forward visitors can move
  const daysBack = 28;
  const daysForward = 90;
  const stripLength = 7;

  /* ---------- Parts of the page ---------- */

  const searchForm = tools.querySelector('[data-search-form]');
  const searchInput = tools.querySelector('[data-search-input]');
  const chips = Array.from(tools.querySelectorAll('[data-chip]'));
  const typeChecks = Array.from(tools.querySelectorAll('[data-type-check]'));
  const placeSelect = tools.querySelector('[data-filter-place]');
  const placesLeftCheckbox = tools.querySelector('[data-filter-places-left]');
  const stepFreeCheckbox = tools.querySelector('[data-filter-step-free]');
  const clearButton = tools.querySelector('[data-clear]');
  const showResultsButton = tools.querySelector('[data-show-results]');
  const toggleButton = tools.querySelector('[data-filter-toggle]');
  const filterPanel = tools.querySelector('[data-filter-panel]');
  const filterCount = tools.querySelector('[data-filter-count]');
  const activeFilters = tools.querySelector('[data-active-filters]');
  const activeList = tools.querySelector('[data-active-list]');
  const clearAllButton = tools.querySelector('[data-clear-all]');
  const viewButtons = Array.from(tools.querySelectorAll('[data-view]'));

  const view = document.querySelector('[data-events-view]');
  const strip = view.querySelector('[data-strip]');
  const stripDays = view.querySelector('[data-strip-days]');
  const stripPrev = view.querySelector('[data-strip-prev]');
  const stripNext = view.querySelector('[data-strip-next]');
  const calendar = view.querySelector('[data-calendar]');
  const monthTitle = view.querySelector('[data-month-title]');
  const weekdayRow = view.querySelector('[data-weekdays]');
  const monthDays = view.querySelector('[data-month-days]');
  const monthPrev = view.querySelector('[data-month-prev]');
  const monthNext = view.querySelector('[data-month-next]');
  const todayButtons = Array.from(view.querySelectorAll('[data-go-today]'));

  const dayTitle = view.querySelector('[data-day-title]');
  const status = view.querySelector('[data-results-status]');
  const pastNote = view.querySelector('[data-past-note]');
  const eventList = view.querySelector('[data-event-list]');
  const emptyMessage = view.querySelector('[data-results-empty]');
  const emptyFiltersText = view.querySelector('[data-empty-filters]');
  const nextDayButton = view.querySelector('[data-next-day]');
  const template = document.querySelector('[data-event-template]');

  /* ---------- Dates ---------- */

  // A date at midnight, so days can be compared
  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  function isSameDay(a, b) {
    return a.getTime() === b.getTime();
  }

  const today = startOfDay(new Date());
  const firstDay = addDays(today, -daysBack);
  const lastDay = addDays(today, daysForward);

  function isInRange(date) {
    return date >= firstDay && date <= lastDay;
  }

  // "2026-12-04" -> a date, or null when it is not a real date
  function parseIsoDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (!match) {
      return null;
    }

    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));

    if (data.toIsoDate(date) !== value) {
      return null;
    }

    return date;
  }

  /* ---------- What is chosen ---------- */

  let selectedCategories = [];
  let selectedService = '';
  let searchWords = [];
  let selectedDate = today;
  let stripStart = addDays(today, -3);
  let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let currentView = 'list';

  // The search and filters need JavaScript, so they are only shown now
  tools.hidden = false;
  view.hidden = false;

  /* ---------- Text helpers ---------- */

  // Lower case and without accents, so "kawa" also finds "Kawą"
  function simplify(value) {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');
  }

  // "1 event", "3 events"; Polish and Ukrainian have three forms
  const pluralRules = new Intl.PluralRules(lang);

  function describeCount(count) {
    if (count === 0) {
      return text.textCountNone;
    }

    const form = pluralRules.select(count);
    let pattern = text.textCountMany;

    if (form === 'one') {
      pattern = text.textCountOne;
    } else if (form === 'few') {
      pattern = text.textCountFew;
    }

    return pattern.replace('{n}', count);
  }

  // The words a visitor might search for, made once for each service
  const searchTexts = {};

  data.events.forEach(function (service) {
    const parts = [
      service.title.en,
      service.title.pl,
      service.title.uk,
      service.summary[lang],
      service.description[lang],
      data.categories[service.category][lang],
      data.places[service.place][lang]
    ];

    searchTexts[service.id] = simplify(parts.join(' '));
  });

  function findService(id) {
    for (let index = 0; index < data.events.length; index++) {
      if (data.events[index].id === id) {
        return data.events[index];
      }
    }

    return null;
  }

  /* ---------- Which events match ---------- */

  function matchesFilters(session) {
    const service = session.event;

    if (selectedService !== '' && service.id !== selectedService) {
      return false;
    }

    if (selectedCategories.length > 0 && !selectedCategories.includes(service.category)) {
      return false;
    }

    if (placeSelect.value !== '' && service.place !== placeSelect.value) {
      return false;
    }

    if (stepFreeCheckbox.checked && !service.stepFree) {
      return false;
    }

    if (placesLeftCheckbox.checked && (session.left === 0 || session.isPast)) {
      return false;
    }

    for (let index = 0; index < searchWords.length; index++) {
      if (!searchTexts[service.id].includes(searchWords[index])) {
        return false;
      }
    }

    return true;
  }

  function getSessions(date) {
    return data.sessionsOnDate(date).filter(matchesFilters);
  }

  function hasAnyFilter() {
    if (selectedService !== '' || selectedCategories.length > 0 || searchWords.length > 0) {
      return true;
    }

    return placeSelect.value !== '' || stepFreeCheckbox.checked || placesLeftCheckbox.checked;
  }

  /* ---------- Filters button ---------- */

  // The filter box is closed until the visitor opens it
  function setFilterBox(open) {
    toggleButton.setAttribute('aria-expanded', String(open));
    filterPanel.hidden = !open;
  }

  toggleButton.addEventListener('click', function () {
    const isOpen = toggleButton.getAttribute('aria-expanded') === 'true';

    setFilterBox(!isOpen);
  });

  // "Show results" closes the box and moves to the day's events
  showResultsButton.addEventListener('click', function () {
    setFilterBox(false);
    dayTitle.focus();
  });

  /* ---------- Active filter pills ---------- */

  // One pill per filter in use: the service from the Services page,
  // the place, free places and step-free. (Types show as the pressed
  // pills above.) Pressing a pill removes only that filter.
  function getActiveFilters() {
    const active = [];

    if (selectedService !== '') {
      const service = findService(selectedService);

      active.push({
        label: text.textServicePill.replace('{name}', service.title[lang]),
        remove: function () {
          selectedService = '';
        }
      });
    }

    if (placeSelect.value !== '') {
      active.push({
        label: data.places[placeSelect.value][lang],
        remove: function () {
          placeSelect.value = '';
        }
      });
    }

    if (placesLeftCheckbox.checked) {
      active.push({
        label: placesLeftCheckbox.nextElementSibling.textContent,
        remove: function () {
          placesLeftCheckbox.checked = false;
        }
      });
    }

    if (stepFreeCheckbox.checked) {
      active.push({
        label: stepFreeCheckbox.nextElementSibling.textContent,
        remove: function () {
          stepFreeCheckbox.checked = false;
        }
      });
    }

    return active;
  }

  function renderActiveFilters() {
    const active = getActiveFilters();

    activeList.innerHTML = '';
    activeFilters.hidden = active.length === 0;

    // "Filters (2)" shows the number even when the box is closed
    if (active.length > 0) {
      filterCount.textContent = ' (' + active.length + ')';
    } else {
      filterCount.textContent = '';
    }

    active.forEach(function (filter, index) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      const hiddenText = document.createElement('span');
      const icon = document.createElement('img');

      button.type = 'button';
      button.className = 'chip chip--remove';

      // Screen readers hear "Remove filter: Step-free access only"
      hiddenText.className = 'visually-hidden';
      hiddenText.textContent = text.textRemove + ': ';

      icon.className = 'icon';
      icon.src = chips[0].querySelector('img').getAttribute('src');
      icon.alt = '';
      icon.width = 14;
      icon.height = 14;

      button.appendChild(hiddenText);
      button.appendChild(document.createTextNode(filter.label));
      button.appendChild(icon);

      button.addEventListener('click', function () {
        filter.remove();
        render();
        focusPillAfterRemoving(index);
      });

      item.appendChild(button);
      activeList.appendChild(item);
    });
  }

  // After a pill is removed, keyboard focus goes to the pill that took
  // its place (or the one before it); with no pills left, to Filters
  function focusPillAfterRemoving(index) {
    const pills = activeList.querySelectorAll('button');

    if (pills.length === 0) {
      toggleButton.focus();
      return;
    }

    if (index < pills.length) {
      pills[index].focus();
    } else {
      pills[pills.length - 1].focus();
    }
  }

  /* ---------- Type pills and type boxes ---------- */

  // Pressing a pill adds its type; pressing it again removes it
  function toggleCategory(category) {
    if (selectedCategories.includes(category)) {
      selectedCategories = selectedCategories.filter(function (item) {
        return item !== category;
      });
    } else {
      selectedCategories.push(category);
    }

    updateChips();
  }

  // Pressed pills are filled in and show an x;
  // the type boxes in the filter box are ticked to match
  function updateChips() {
    chips.forEach(function (chip) {
      if (selectedCategories.includes(chip.dataset.chip)) {
        chip.setAttribute('aria-pressed', 'true');
      } else {
        chip.setAttribute('aria-pressed', 'false');
      }
    });

    typeChecks.forEach(function (check) {
      check.checked = selectedCategories.includes(check.value);
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      toggleCategory(chip.dataset.chip);
      render();
    });
  });

  // Ticking a type in the filter box works the same as pressing its pill
  typeChecks.forEach(function (check) {
    check.addEventListener('change', function () {
      toggleCategory(check.value);
      render();
    });
  });

  [placeSelect, placesLeftCheckbox, stepFreeCheckbox].forEach(function (control) {
    control.addEventListener('change', render);
  });

  /* ---------- Search ---------- */

  function readSearchWords() {
    searchWords = simplify(searchInput.value).split(/\s+/).filter(function (word) {
      return word !== '';
    });
  }

  // Results change only when Search is pressed (as on the home page)
  searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    readSearchWords();
    render();
    dayTitle.focus();
  });

  // When the box is emptied, every event shows again straight away
  searchInput.addEventListener('input', function () {
    if (searchInput.value.trim() === '') {
      searchWords = [];
      render();
    }
  });

  /* ---------- Clearing ---------- */

  // Clear filters: no service, types, place, free places or step-free.
  // The search words stay.
  function clearFilters() {
    selectedService = '';
    selectedCategories = [];
    updateChips();
    placeSelect.value = '';
    placesLeftCheckbox.checked = false;
    stepFreeCheckbox.checked = false;
    render();
  }

  clearButton.addEventListener('click', clearFilters);

  clearAllButton.addEventListener('click', function () {
    clearFilters();
    toggleButton.focus();
  });

  /* ---------- List or calendar ---------- */

  function setView(name) {
    currentView = name;

    viewButtons.forEach(function (button) {
      if (button.dataset.view === name) {
        button.setAttribute('aria-pressed', 'true');
      } else {
        button.setAttribute('aria-pressed', 'false');
      }
    });

    strip.hidden = name !== 'list';
    calendar.hidden = name !== 'calendar';

    if (name === 'calendar') {
      view.classList.add('events-view--calendar');
    } else {
      view.classList.remove('events-view--calendar');
    }
  }

  viewButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      setView(button.dataset.view);
      showDate(selectedDate);
      render();
    });
  });

  /* ---------- Choosing a day ---------- */

  // Makes sure the strip and the calendar show the given day
  function showDate(date) {
    const stripEnd = addDays(stripStart, stripLength - 1);

    if (date < stripStart || date > stripEnd) {
      stripStart = addDays(date, -3);
    }

    shownMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  }

  function selectDate(date) {
    selectedDate = date;
    showDate(date);
    render();
  }

  // After choosing a day the buttons are made again, so keyboard focus
  // goes back to the button of the chosen day
  function focusDayButton() {
    const iso = data.toIsoDate(selectedDate);
    const button = view.querySelector('[data-date="' + iso + '"]:not([hidden])');

    if (button) {
      button.focus();
    }
  }

  todayButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      stripStart = addDays(today, -3);
      selectDate(today);
      dayTitle.focus();
    });
  });

  /* ---------- Date strip ---------- */

  // Name read out for a day button. It starts with the text that is
  // seen on the button, in the same order (so voice control users can
  // say it), e.g. "Fri 4 Dec, 3 events, Today"
  // or "4, Friday 4 December, 3 events"
  function buildDayLabel(visibleText, date, count) {
    const parts = [visibleText, describeCount(count)];

    if (isSameDay(date, today)) {
      parts.push(text.textToday);
    }

    return parts.join(', ');
  }

  function renderStrip() {
    stripDays.innerHTML = '';

    for (let offset = 0; offset < stripLength; offset++) {
      const date = addDays(stripStart, offset);
      const count = getSessions(date).length;
      const item = document.createElement('li');
      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'date-strip__day';
      button.dataset.date = data.toIsoDate(date);
      const weekday = format.formatShortWeekday(date, lang);
      const month = format.formatShortMonth(date, lang);
      const visibleText = weekday + ' ' + date.getDate() + ' ' + month;

      button.setAttribute('aria-label', buildDayLabel(visibleText, date, count));
      button.setAttribute('aria-pressed', String(isSameDay(date, selectedDate)));
      button.disabled = !isInRange(date);

      if (isSameDay(date, today)) {
        button.setAttribute('aria-current', 'date');
      }

      if (date < today) {
        button.classList.add('is-past');
      }

      if (count > 0) {
        button.classList.add('has-events');
      }

      // Visible text: "Fri", "4", "Dec" and the number of events with a
      // word, e.g. "2 events", so it is clear what the number means
      // (Iteration 1, P3)
      button.innerHTML = `
        <span class="date-strip__weekday">${weekday}</span>
        <span class="date-strip__number">${date.getDate()}</span>
        <span class="date-strip__month">${month}</span>
        <span class="date-strip__count">${describeCount(count)}</span>`;

      button.addEventListener('click', function () {
        selectDate(date);
        focusDayButton();
      });

      item.appendChild(button);
      stripDays.appendChild(item);
    }

    keepChosenDayInView();

    stripPrev.disabled = stripStart <= firstDay;
    stripNext.disabled = addDays(stripStart, stripLength - 1) >= lastDay;
  }

  // On phones the strip scrolls sideways: show the chosen day (or
  // today) in the middle, without scrolling the whole page
  function keepChosenDayInView() {
    let button = stripDays.querySelector('[aria-pressed="true"]');

    if (!button) {
      button = stripDays.querySelector('[aria-current="date"]');
    }

    if (!button || stripDays.scrollWidth <= stripDays.clientWidth) {
      return;
    }

    const item = button.parentElement;

    stripDays.scrollLeft = item.offsetLeft - (stripDays.clientWidth - item.offsetWidth) / 2;
  }

    stripPrev.addEventListener('click', function () {
    stripStart = addDays(stripStart, -stripLength);
    render();
  });

  stripNext.addEventListener('click', function () {
    stripStart = addDays(stripStart, stripLength);
    render();
  });

  /* ---------- Month calendar ---------- */

  // Column headings, Monday first (5 January 2026 was a Monday)
  for (let offset = 0; offset < 7; offset++) {
    const day = new Date(2026, 0, 5 + offset);
    const heading = document.createElement('th');

    heading.scope = 'col';
    heading.textContent = format.formatShortWeekday(day, lang);
    weekdayRow.appendChild(heading);
  }

  function renderCalendar() {
    const year = shownMonth.getFullYear();
    const month = shownMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Empty cells before the 1st, so the 1st is under its weekday
    const emptyCells = (shownMonth.getDay() + 6) % 7;

    monthTitle.textContent = format.formatMonthYear(shownMonth, lang);
    monthDays.innerHTML = '';

    let row = document.createElement('tr');

    for (let index = 0; index < emptyCells; index++) {
      row.appendChild(document.createElement('td'));
    }

    for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber++) {
      const date = new Date(year, month, dayNumber);
      const count = getSessions(date).length;
      const cell = document.createElement('td');
      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'calendar__day';
      button.dataset.date = data.toIsoDate(date);
      const visibleText = dayNumber + ', ' + format.formatLongDay(date, lang);

      button.setAttribute('aria-label', buildDayLabel(visibleText, date, count));
      button.setAttribute('aria-pressed', String(isSameDay(date, selectedDate)));
      button.disabled = !isInRange(date);

      if (isSameDay(date, today)) {
        button.setAttribute('aria-current', 'date');
      }

      if (date < today) {
        button.classList.add('is-past');
      }

      if (count > 0) {
        button.classList.add('has-events');
      }

      button.innerHTML = `
        <span class="calendar__number">${dayNumber}</span>
        <span class="calendar__count">${count}</span>`;

      button.addEventListener('click', function () {
        selectDate(date);
        focusDayButton();
      });

      cell.appendChild(button);
      row.appendChild(cell);

      // A new row after every Sunday
      if (row.children.length === 7) {
        monthDays.appendChild(row);
        row = document.createElement('tr');
      }
    }

    // Fill the last week with empty cells
    if (row.children.length > 0) {
      while (row.children.length < 7) {
        row.appendChild(document.createElement('td'));
      }

      monthDays.appendChild(row);
    }

    const monthBefore = new Date(year, month, 0);
    const monthAfter = new Date(year, month + 1, 1);

    monthPrev.disabled = monthBefore < firstDay;
    monthNext.disabled = monthAfter > lastDay;
  }

  monthPrev.addEventListener('click', function () {
    shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() - 1, 1);
    render();
  });

  monthNext.addEventListener('click', function () {
    shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + 1, 1);
    render();
  });

  /* ---------- Events of the chosen day ---------- */

  function describeWhen(session) {
    const minutes = text.textMinutes.replace('{n}', session.event.length);

    return format.formatDate(session.start, lang) + ' · ' + minutes;
  }

  function buildEventItem(session) {
    const service = session.event;
    const item = template.content.firstElementChild.cloneNode(true);

    const category = item.querySelector('[data-item-category]');
    const title = item.querySelector('[data-item-title]');
    const summary = item.querySelector('[data-item-summary]');
    const when = item.querySelector('[data-item-when]');
    const place = item.querySelector('[data-item-place]');
    const cost = item.querySelector('[data-item-cost]');
    const access = item.querySelector('[data-item-access]');
    const bring = item.querySelector('[data-item-bring]');
    const places = item.querySelector('[data-item-places]');
    const bookLink = item.querySelector('[data-item-book]');
    const bookName = item.querySelector('[data-item-book-name]');

    category.textContent = data.categories[service.category][lang];
    title.textContent = service.title[lang];
    summary.textContent = service.summary[lang];
    when.textContent = describeWhen(session);
    when.setAttribute('datetime', session.start.toISOString());
    place.textContent = data.places[service.place][lang];
    bring.textContent = service.bring[lang];

    if (service.free) {
      cost.textContent = text.textFree;
    }

    if (service.stepFree) {
      access.textContent = text.textStepFreeYes;
    } else {
      access.textContent = text.textStepFreeNo;
    }

    // Past and full events cannot be booked
    if (session.isPast) {
      item.classList.add('is-past');
      places.textContent = text.textFinished;
      places.classList.add('event-item__places--closed');
      bookLink.remove();
    } else if (session.left === 0) {
      places.textContent = text.textBookedOut;
      places.classList.add('event-item__places--closed');
      bookLink.remove();
    } else {
      places.textContent = text.textPlacesAvailable;

      // The event and date are already chosen on the booking page
      let url = bookingUrl + '?event=' + encodeURIComponent(service.id) + '&date=' + session.date;

      if (window.HubLinks) {
        url = window.HubLinks.addIndex(url);
      }

      bookLink.setAttribute('href', url);

      // Screen readers hear "Book a place for Chair Yoga"
      bookName.textContent = ' ' + text.textBookFor.replace('{name}', service.title[lang]);
    }

    return item;
  }

  // The first day after the chosen one (and not before today) that
  // has events with the current search and filters
  function findNextDayWithEvents() {
    let date = addDays(selectedDate, 1);

    if (date < today) {
      date = today;
    }

    while (date <= lastDay) {
      if (getSessions(date).length > 0) {
        return date;
      }

      date = addDays(date, 1);
    }

    return null;
  }

  // The first day from today with an event that still has places
  function findFirstBookableDay() {
    let date = today;

    while (date <= lastDay) {
      const bookable = getSessions(date).filter(function (session) {
        return !session.isPast && session.left > 0;
      });

      if (bookable.length > 0) {
        return date;
      }

      date = addDays(date, 1);
    }

    return null;
  }

  function renderDay() {
    const sessions = getSessions(selectedDate);
    let title = format.formatLongDay(selectedDate, lang);

    if (isSameDay(selectedDate, today)) {
      title = text.textToday + ' – ' + title;
    }

    dayTitle.textContent = title;
    status.textContent = describeCount(sessions.length);
    pastNote.hidden = selectedDate >= today;

    eventList.innerHTML = '';

    sessions.forEach(function (session) {
      eventList.appendChild(buildEventItem(session));
    });

    // Nothing on this day
    emptyMessage.hidden = sessions.length > 0;
    eventList.hidden = sessions.length === 0;
    emptyFiltersText.hidden = !hasAnyFilter();

    if (sessions.length === 0) {
      const nextDay = findNextDayWithEvents();

      nextDayButton.hidden = nextDay === null;

      if (nextDay !== null) {
        nextDayButton.textContent = text.textNextDay.replace('{day}', format.formatLongDay(nextDay, lang));
        nextDayButton.onclick = function () {
          selectDate(nextDay);
          dayTitle.focus();
        };
      }
    }
  }

  /* ---------- Show everything ---------- */

  function render() {
    renderActiveFilters();

    if (currentView === 'list') {
      renderStrip();
    } else {
      renderCalendar();
    }

    renderDay();
  }

  /* ---------- Start values from the address ---------- */

  const params = new URLSearchParams(window.location.search);
  const queryParam = params.get('q');
  const categoryParam = params.get('category');
  const serviceParam = params.get('event');
  const dateParam = params.get('date');
  const viewParam = params.get('view');

  if (queryParam !== null) {
    searchInput.value = queryParam;
    readSearchWords();
  }

  if (categoryParam !== null && data.categories[categoryParam]) {
    toggleCategory(categoryParam);
  }

  // Coming from a service: calendar view with only that service,
  // starting on its first session that can still be booked
  let startDate = today;
  const service = findService(serviceParam);

  if (service !== null) {
    selectedService = service.id;
    setView('calendar');

    const firstBookableDay = findFirstBookableDay();

    if (firstBookableDay !== null) {
      startDate = firstBookableDay;
    }
  }

  if (viewParam === 'calendar') {
    setView('calendar');
  }

  if (dateParam !== null) {
    const date = parseIsoDate(dateParam);

    if (date !== null && isInRange(date)) {
      startDate = date;
    }
  }

  selectedDate = startDate;
  showDate(startDate);
  render();
})();
