/* =========================================================
   format.js – shared formatting for all pages
   One date and time format everywhere, in the page language,
   e.g. "Fri 4 Dec, 10:00" (NFR17). Stays when the back end is added.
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

  return {
    formatDate: formatDate
  };
})();
