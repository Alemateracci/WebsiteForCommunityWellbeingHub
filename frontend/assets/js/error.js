/* =========================================================
   error.js – Error page
   Shows the "Try again" button (it needs JavaScript) and reloads
   the page when it is pressed, so a page that failed to load is retried.
   ========================================================= */
(function () {
  const retryItem = document.querySelector('[data-retry]');

  if (!retryItem) {
    return;
  }

  // The button is hidden in the HTML, so people without JavaScript
  // never see a button that does nothing
  retryItem.hidden = false;

  const retryButton = retryItem.querySelector('button');

  retryButton.addEventListener('click', function () {
    window.location.reload();
  });
})();
