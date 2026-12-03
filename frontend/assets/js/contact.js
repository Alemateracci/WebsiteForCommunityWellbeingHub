/* =========================================================
   contact.js – Contact page
   The Google map is only loaded when the visitor presses "Show map",
   so no data goes to Google before they choose it (PR6).
   Without JavaScript the "Open in Google Maps" link still works.
   ========================================================= */
(function () {
  const mapArea = document.querySelector('[data-map]');

  if (!mapArea) {
    return;
  }

  const showButton = mapArea.querySelector('[data-map-button]');
  const consent = mapArea.querySelector('[data-map-consent]');

  // The button is hidden in the HTML because it needs JavaScript
  showButton.hidden = false;

  showButton.addEventListener('click', function () {
    const frame = document.createElement('iframe');

    frame.src = mapArea.dataset.mapSrc;
    frame.title = mapArea.dataset.mapTitle;
    frame.className = 'map__frame';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer-when-downgrade';

    // Replace the message and button with the map
    consent.remove();
    mapArea.appendChild(frame);

    // Keep keyboard focus in the same place on the page
    mapArea.focus();
  });
})();
