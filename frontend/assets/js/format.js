/* =========================================================
   format.js – shared formatting for all pages
   One date and time format everywhere, in the page language,
   e.g. "Fri 4 Dec, 10:00" (NFR17), plus day and month names for the
   Events page. Stays when the back end is added.
   ========================================================= */
window.HubFormat = (function () {

  /* ---------- Locale for each page language ---------- */
  const locales = {
    en: 'en-GB',
    pl: 'pl-PL',
    uk: 'uk-UA'
  };

  /* ---------- Date and time ---------- */
  function formatDate(date, lang) {
    const locale = locales[lang];

    const dayFormat = new Intl.DateTimeFormat(locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });

    const timeFormat = new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });

    const day = dayFormat.format(date);
    const time = timeFormat.format(date);

    return `${day}, ${time}`;
  }

  /* ---------- Parts of a date (Events page) ---------- */

  // Polish and Ukrainian day and month names start with a small
  // letter, so headings and buttons get a capital first letter
  function capitalise(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function formatWithOptions(date, lang, options) {
    const locale = locales[lang];
    const dateFormat = new Intl.DateTimeFormat(locale, options);

    return capitalise(dateFormat.format(date));
  }

  // "Friday 4 December"
  function formatLongDay(date, lang) {
    return formatWithOptions(date, lang, {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
  }

  // "December 2026"
  function formatMonthYear(date, lang) {
    return formatWithOptions(date, lang, {
      month: 'long',
      year: 'numeric'
    });
  }

  // "Fri"
  function formatShortWeekday(date, lang) {
    return formatWithOptions(date, lang, {
      weekday: 'short'
    });
  }

  // "Dec"
  function formatShortMonth(date, lang) {
    return formatWithOptions(date, lang, {
      month: 'short'
    });
  }

  return {
    formatDate: formatDate,
    formatLongDay: formatLongDay,
    formatMonthYear: formatMonthYear,
    formatShortWeekday: formatShortWeekday,
    formatShortMonth: formatShortMonth
  };
})();
