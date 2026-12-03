/* =========================================================
   layout.js – shared behaviour on every page
   - Mobile menu (hamburger) open / close
   - A+ larger text button (remembered for this browser session only, PR6)
   ========================================================= */
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');

  /* ---------- Session storage helpers (may be blocked, so wrapped) ---------- */
  function readSession(key) {
    try { return window.sessionStorage.getItem(key); } catch (e) { return null; }
  }
  function writeSession(key, value) {
    try { window.sessionStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  /* ---------- A+ larger text ---------- */
  var textBtn = document.querySelector('[data-text-size]');
  function applyTextSize(large) {
    root.classList.toggle('text-large', large);
    if (textBtn) textBtn.setAttribute('aria-pressed', large ? 'true' : 'false');
  }
  applyTextSize(readSession('cwh-text-large') === '1');
  if (textBtn) {
    textBtn.addEventListener('click', function () {
      var large = !root.classList.contains('text-large');
      applyTextSize(large);
      writeSession('cwh-text-large', large ? '1' : '0');
    });
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector('[data-menu-button]');
  var panel = document.getElementById('nav-panel');
  if (!menuBtn || !panel) return;

  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    panel.classList.toggle('is-open', open);
    var label = menuBtn.querySelector('.menu-btn__text');
    if (label) label.textContent = open ? menuBtn.dataset.closeLabel : menuBtn.dataset.openLabel;
  }

  menuBtn.addEventListener('click', function () {
    setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
  });

  // Escape closes the menu and returns focus to the button (AR3)
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuBtn.focus();
    }
  });

  // Reset when the screen becomes wide enough for the full menu
  var wide = window.matchMedia('(min-width: 74.0625rem)');
  function onWidthChange() { if (wide.matches) setMenu(false); }
  if (wide.addEventListener) wide.addEventListener('change', onWidthChange);
  else if (wide.addListener) wide.addListener(onWidthChange);
})();

/* 
   Clean links (e.g. "../events/") open index.html automatically on a server.
   When the site is opened straight from files (file://), the browser would show
   the folder instead, so "index.html" is added to those links.
*/
(function () {
  if (window.location.protocol !== 'file:') return;
  var links = document.querySelectorAll('a[href]');
  for (var i = 0; i < links.length; i++) {
    var href = links[i].getAttribute('href');
    if (/^(https?:|mailto:|tel:|#)/.test(href)) continue;
    if (href.slice(-1) === '/') links[i].setAttribute('href', href + 'index.html');
  }
})();
