/* =========================================================
   error.js – Error page
   Shows the "Try again" button (it needs JavaScript) and reloads
   the page when it is pressed, so a page that failed to load is retried.
   ========================================================= */
(function () {
  var item = document.querySelector('[data-retry]');
  if (!item) return;

  // The button is hidden in the HTML, so people without JavaScript never see a button that does nothing
  item.hidden = false;

  item.querySelector('button').addEventListener('click', function () {
    window.location.reload();
  });
})();
