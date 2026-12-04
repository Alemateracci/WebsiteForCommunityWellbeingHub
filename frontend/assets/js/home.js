/* =========================================================
   home.js – Home page
   Fills the "Coming up this week" row with the next three
   sessions from the service data (mock-data.js).
   Without JavaScript, the link to the events page is still there.
   ========================================================= */
(function () {
  const list = document.querySelector('[data-upcoming]');

  if (!list || !window.HubData || !window.HubFormat) {
    return;
  }

  const lang = document.documentElement.lang;
  const data = window.HubData;
  const iconFolder = '../assets/images/icons/';
  const photoFolder = '../assets/images/services/';

  // Page addresses come from the HTML, because folder names differ in each language
  const bookingUrl = list.dataset.bookingUrl;
  const eventsUrl = list.dataset.eventsUrl;

  /* ---------- Text in each language ---------- */
  const translations = {
    en: {
      placesAvailable: 'Places available',
      full: 'Booked out',
      book: 'Book',
      otherDates: 'See other dates',
      stepFree: 'Step-free access',
      free: 'Free',
      noEvents: 'No events in the next few days.'
    },
    pl: {
      placesAvailable: 'Wolne miejsca',
      full: 'Brak miejsc',
      book: 'Zarezerwuj',
      otherDates: 'Zobacz inne terminy',
      stepFree: 'Dostęp bez schodów',
      free: 'Bezpłatnie',
      noEvents: 'Brak wydarzeń w najbliższych dniach.'
    },
    uk: {
      placesAvailable: 'Є вільні місця',
      full: 'Місць немає',
      book: 'Забронювати',
      otherDates: 'Інші дати',
      stepFree: 'Доступ без сходів',
      free: 'Безкоштовно',
      noEvents: 'Найближчими днями подій немає.'
    }
  };

  const text = translations[lang];

  /* ---------- Next three sessions in the coming week ---------- */
  const sessions = data.upcomingSessions(7).slice(0, 3);

  if (sessions.length === 0) {
    list.insertAdjacentHTML('beforebegin', `<p>${text.noEvents}</p>`);
    return;
  }

  /* ---------- Parts of one card ---------- */

  // Book button, or a link to other dates when the session is full
  function buildAction(event, session, isFull) {
    if (isFull) {
      return `
        <a class="btn btn--secondary btn--block" href="${eventsUrl}?event=${event.id}">
          ${text.otherDates}
        </a>`;
    }

    // The event and date are already chosen on the booking page
    return `
      <a class="btn btn--primary btn--block" href="${bookingUrl}?event=${event.id}&amp;date=${session.date}">
        ${text.book}<span class="visually-hidden">: ${event.title[lang]}</span>
      </a>`;
  }

  function buildStepFree(event) {
    if (!event.stepFree) {
      return '';
    }

    return `
      <p class="card__meta">
        <img class="icon" src="${iconFolder}accessible.svg" alt="" width="20" height="20">
        ${text.stepFree}
      </p>`;
  }

  function buildPlaces(session, isFull) {
    if (isFull) {
      return `<p class="event-card__places is-full">${text.full} · ${text.free}</p>`;
    }

    return `<p class="event-card__places">${text.placesAvailable} · ${text.free}</p>`;
  }

  /* ---------- One card for each session ---------- */
  sessions.forEach(function (session) {
    const event = session.event;
    const category = data.categories[event.category];
    const place = data.places[event.place][lang];
    const date = window.HubFormat.formatDate(session.start, lang);
    const isFull = session.left === 0;

    const item = document.createElement('li');

    item.innerHTML = `
      <article class="card event-card">
        <img class="card__media" src="${photoFolder}${category.image}.webp" alt="" width="960" height="540" loading="lazy">
        <div class="card__body">
          <p class="event-card__category">${category[lang]}</p>
          <h3>${event.title[lang]}</h3>
          <p class="card__meta">
            <img class="icon" src="${iconFolder}calendar.svg" alt="" width="20" height="20">
            <time datetime="${session.start.toISOString()}">${date}</time>
          </p>
          <p class="card__meta">
            <img class="icon" src="${iconFolder}location.svg" alt="" width="20" height="20">
            ${place}
          </p>
          ${buildStepFree(event)}
          ${buildPlaces(session, isFull)}
        </div>
        <div class="card__actions">
          ${buildAction(event, session, isFull)}
        </div>
      </article>`;

    list.appendChild(item);
  });

  /* ---------- Links when opened from files ---------- */
  // The new card links also need index.html (see layout.js)
  if (window.HubLinks) {
    const links = list.querySelectorAll('a[href]');

    links.forEach(function (link) {
      const href = link.getAttribute('href');
      link.setAttribute('href', window.HubLinks.addIndex(href));
    });
  }
})();
