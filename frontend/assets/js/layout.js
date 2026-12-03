/* =========================================================
   layout.js – shared behaviour on every page
   - Mobile menu (hamburger) open / close
   - A+ larger text button (remembered for this browser session only, PR6)
   - Clean links when the site is opened straight from files
   ========================================================= */

/* ---------- Menu and larger text ---------- */
(function () {
  const root = document.documentElement;
  const textSizeKey = 'cwh-text-large';

  // JavaScript is running, so the no-JavaScript styles are no longer needed
  root.classList.remove('no-js');

  /* ---------- Session storage helpers ---------- */
  // The browser may block storage (e.g. private mode), so errors are caught

  function readSession(key) {
    try {
      return window.sessionStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeSession(key, value) {
    try {
      window.sessionStorage.setItem(key, value);
    } catch (error) {
      // Storage is blocked: the setting only lasts until the page changes
    }
  }

  /* ---------- A+ larger text ---------- */
  const textButton = document.querySelector('[data-text-size]');

  function applyTextSize(isLarge) {
    if (isLarge) {
      root.classList.add('text-large');
    } else {
      root.classList.remove('text-large');
    }

    if (textButton) {
      textButton.setAttribute('aria-pressed', String(isLarge));
    }
  }

  // Use the size chosen earlier in this session
  const savedSize = readSession(textSizeKey);
  applyTextSize(savedSize === '1');

  if (textButton) {
    textButton.addEventListener('click', function () {
      const isLarge = !root.classList.contains('text-large');

      applyTextSize(isLarge);

      if (isLarge) {
        writeSession(textSizeKey, '1');
      } else {
        writeSession(textSizeKey, '0');
      }
    });
  }

  /* ---------- Mobile menu ---------- */
  const menuButton = document.querySelector('[data-menu-button]');
  const menuPanel = document.getElementById('nav-panel');

  if (!menuButton || !menuPanel) {
    return;
  }

  function isMenuOpen() {
    return menuButton.getAttribute('aria-expanded') === 'true';
  }

  function setMenu(isOpen) {
    menuButton.setAttribute('aria-expanded', String(isOpen));

    if (isOpen) {
      menuPanel.classList.add('is-open');
    } else {
      menuPanel.classList.remove('is-open');
    }

    // The button text changes between "Menu" and "Close"
    const label = menuButton.querySelector('.menu-btn__text');

    if (label) {
      if (isOpen) {
        label.textContent = menuButton.dataset.closeLabel;
      } else {
        label.textContent = menuButton.dataset.openLabel;
      }
    }
  }

  menuButton.addEventListener('click', function () {
    setMenu(!isMenuOpen());
  });

  // Escape closes the menu and returns focus to the button (AR3)
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && isMenuOpen()) {
      setMenu(false);
      menuButton.focus();
    }
  });

  // Close the menu when the screen becomes wide enough for the full menu
  const wideScreen = window.matchMedia('(min-width: 74.0625rem)');

  wideScreen.addEventListener('change', function () {
    if (wideScreen.matches) {
      setMenu(false);
    }
  });
})();

/*
   Clean links (e.g. "../events/") open index.html automatically on a server.
   When the site is opened straight from files (file://), the browser would show
   the folder instead, so "index.html" is added to those links.
*/
(function () {
  if (window.location.protocol !== 'file:') {
    return;
  }

  // Adds index.html after a folder:
  // "../events/"         → "../events/index.html"
  // "booking/?event=x"   → "booking/index.html?event=x"
  function addIndex(url) {
    const isExternal = /^(https?:|mailto:|tel:|#)/.test(url);

    if (isExternal) {
      return url;
    }

    return url.replace(/\/(\?|#|$)/, '/index.html$1');
  }

  // Shared with page scripts that add links later (e.g. home.js)
  window.HubLinks = {
    addIndex: addIndex
  };

  const links = document.querySelectorAll('a[href]');

  links.forEach(function (link) {
    const href = link.getAttribute('href');
    link.setAttribute('href', addIndex(href));
  });

  // Search forms send the visitor to a folder too
  const forms = document.querySelectorAll('form[action]');

  forms.forEach(function (form) {
    const action = form.getAttribute('action');
    form.setAttribute('action', addIndex(action));
  });
})();
