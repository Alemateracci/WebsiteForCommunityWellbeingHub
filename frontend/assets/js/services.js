/* =========================================================
   services.js – Services page
   Builds the service cards from the service data (window.HubData in
   mock-data.js) and lets visitors:
   - search by words when Search is pressed; emptying the box shows
     every service again (also filled in from the home page, ?q=)
   - press one or more type pills; a pressed pill shows an x and
     pressing it again removes just that type
   - sort by name (A to Z, Z to A) or by length (shortest, longest)
   - open the filter box (closed at first) to choose types (the same
     as the pills), a place, a length and step-free access; each one
     in use shows as a pill with an x
   - move between pages (9 services per page)
   - open a service in a window with a longer description, details
     and a link to its dates on the Events page (or to Contact when
     there are none, FR3)
   A type can also come from the address, e.g. ?category=family
   The data stays in the front end; only bookings go to the back end.
   ========================================================= */
(function () {
  const tools = document.querySelector('[data-finder]');

  if (!tools) {
    return;
  }

  // Without the data there is nothing to show
  if (!window.HubData) {
    return;
  }

  const servicesPerPage = 9;
  const lang = tools.dataset.lang;
  const eventsUrl = tools.dataset.eventsUrl;
  const imagesUrl = tools.dataset.imagesUrl;

  const data = window.HubData;

  const searchForm = tools.querySelector('[data-search-form]');
  const searchInput = tools.querySelector('[data-search-input]');
  const chips = Array.from(tools.querySelectorAll('[data-chip]'));
  const typeChecks = Array.from(tools.querySelectorAll('[data-type-check]'));
  const placeSelect = tools.querySelector('[data-filter-place]');
  const durationSelect = tools.querySelector('[data-filter-duration]');
  const stepFreeCheckbox = tools.querySelector('[data-filter-step-free]');
  const sortSelect = tools.querySelector('[data-sort]');
  const clearButton = tools.querySelector('[data-clear]');
  const showResultsButton = tools.querySelector('[data-show-results]');
  const toggleButton = tools.querySelector('[data-filter-toggle]');
  const filterPanel = tools.querySelector('[data-filter-panel]');
  const filterCount = tools.querySelector('[data-filter-count]');
  const activeFilters = tools.querySelector('[data-active-filters]');
  const activeList = tools.querySelector('[data-active-list]');
  const clearAllButton = tools.querySelector('[data-clear-all]');

  const list = document.querySelector('[data-services-list]');
  const template = document.querySelector('[data-card-template]');
  const status = document.querySelector('[data-results-status]');
  const emptyMessage = document.querySelector('[data-results-empty]');
  const clearEmptyButton = document.querySelector('[data-clear-empty]');
  const pagination = document.querySelector('[data-pagination]');
  const pageList = pagination.querySelector('[data-pages]');
  const prevButton = pagination.querySelector('[data-prev]');
  const nextButton = pagination.querySelector('[data-next]');
  const pageSummary = pagination.querySelector('[data-page-summary]');

  // The types chosen with the chips, e.g. ['family', 'active']
  let selectedCategories = [];
  let currentPage = 1;

  // The search and filters need JavaScript, so they are only shown now
  tools.hidden = false;

  /* ---------- Text helpers ---------- */

  // Lower case and without accents, so "zdrowie" also finds "Zdrówie"
  // and "polski" finds "Polski"
  function simplify(text) {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');
  }

  function describeAccess(service) {
    if (service.stepFree) {
      return tools.dataset.stepFreeYes;
    }

    return tools.dataset.stepFreeNo;
  }

  /* ---------- Services ---------- */

  // One entry per service, with the card made once and reused
  const services = data.events.map(function (service) {
    const card = buildCard(service);

    return {
      service: service,
      hasSessions: service.day !== null,
      card: card,
      searchText: buildSearchText(service)
    };
  });

  // All the words a visitor might search for: the name in every
  // language, plus the texts and type in the page language
  function buildSearchText(service) {
    const parts = [
      service.title.en,
      service.title.pl,
      service.title.uk,
      service.summary[lang],
      service.description[lang],
      service.details[lang],
      service.audience[lang],
      data.categories[service.category][lang],
      data.places[service.place][lang]
    ];

    return simplify(parts.join(' '));
  }

  /* ---------- Cards ---------- */

  function buildCard(service) {
    const card = template.content.firstElementChild.cloneNode(true);

    const photo = card.querySelector('[data-card-photo]');
    const category = card.querySelector('[data-card-category]');
    const openButton = card.querySelector('[data-card-open]');
    const summary = card.querySelector('[data-card-summary]');
    const who = card.querySelector('[data-card-who]');
    const place = card.querySelector('[data-card-place]');
    const access = card.querySelector('[data-card-access]');

    photo.src = photoUrl(service);
    category.textContent = data.categories[service.category][lang];
    openButton.textContent = service.title[lang];
    summary.textContent = service.summary[lang];
    who.textContent = service.audience[lang];
    place.textContent = data.places[service.place][lang];
    access.textContent = describeAccess(service);

    openButton.addEventListener('click', function () {
      openService(service, openButton);
    });

    return card;
  }

  // e.g. "../../assets/images/services/active.webp"
  function photoUrl(service) {
    return imagesUrl + service.image + '.webp';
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

  // "Show results" closes the box and moves to the results
  showResultsButton.addEventListener('click', function () {
    setFilterBox(false);
    status.focus();
  });

  /* ---------- Active filter pills ---------- */

  // One pill per filter from the box in use: place, length and step-free.
  // (The types already show as pressed pills with an x.)
  // Each pill is a button; pressing it removes only that filter.
  function getActiveFilters() {
    const active = [];

    if (placeSelect.value !== '') {
      active.push({
        label: data.places[placeSelect.value][lang],
        remove: function () {
          placeSelect.value = '';
        }
      });
    }

    if (durationSelect.value !== '') {
      const durationLabel = durationSelect.options[durationSelect.selectedIndex].textContent;

      active.push({
        label: durationLabel,
        remove: function () {
          durationSelect.value = '';
        }
      });
    }

    if (stepFreeCheckbox.checked) {
      const stepFreeLabel = stepFreeCheckbox.nextElementSibling.textContent;

      active.push({
        label: stepFreeLabel,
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

    // "Filters (3)" shows the number even when the box is closed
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

      // Screen readers hear "Remove filter: Family"
      hiddenText.className = 'visually-hidden';
      hiddenText.textContent = filterPanel.dataset.removeLabel + ': ';

      icon.className = 'icon';
      icon.src = imagesUrl + 'icons/close-white.svg';
      icon.alt = '';
      icon.width = 14;
      icon.height = 14;

      button.appendChild(hiddenText);
      button.appendChild(document.createTextNode(filter.label));
      button.appendChild(icon);

      button.addEventListener('click', function () {
        filter.remove();
        currentPage = 1;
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

  /* ---------- Which services match ---------- */

  function getMatchingServices() {
    // Every word typed must appear somewhere in the service
    const words = simplify(searchInput.value).split(/\s+/).filter(function (word) {
      return word !== '';
    });

    const place = placeSelect.value;
    const duration = durationSelect.value;
    const onlyStepFree = stepFreeCheckbox.checked;

    const matching = services.filter(function (entry) {
      const service = entry.service;

      // With types chosen, the service must be one of them
      if (selectedCategories.length > 0 && !selectedCategories.includes(service.category)) {
        return false;
      }

      if (place !== '' && service.place !== place) {
        return false;
      }

      if (onlyStepFree && !service.stepFree) {
        return false;
      }

      if (duration !== '' && getLengthGroup(service.length) !== duration) {
        return false;
      }

      for (let index = 0; index < words.length; index++) {
        if (!entry.searchText.includes(words[index])) {
          return false;
        }
      }

      return true;
    });

    matching.sort(function (a, b) {
      if (sortSelect.value === 'za') {
        return compareNames(b, a);
      }

      if (sortSelect.value === 'short') {
        return compareLengths(a, b);
      }

      if (sortSelect.value === 'long') {
        return compareLengths(b, a);
      }

      return compareNames(a, b);
    });

    return matching;
  }

  function compareNames(a, b) {
    return a.service.title[lang].localeCompare(b.service.title[lang], lang);
  }

  // Shorter first; services of the same length are in name order
  function compareLengths(a, b) {
    if (a.service.length === b.service.length) {
      return compareNames(a, b);
    }

    return a.service.length - b.service.length;
  }

  // Length groups used by the "How long it lasts" filter
  function getLengthGroup(minutes) {
    if (minutes <= 60) {
      return 'short';
    }

    if (minutes <= 120) {
      return 'medium';
    }

    return 'long';
  }

  /* ---------- Page buttons ---------- */

  function buildPageButtons(pageCount) {
    pageList.innerHTML = '';

    for (let page = 1; page <= pageCount; page++) {
      const item = document.createElement('li');
      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'pagination__page';
      button.textContent = String(page);
      button.setAttribute('aria-label', tools.dataset.pageLabel + ' ' + page);

      if (page === currentPage) {
        button.setAttribute('aria-current', 'page');
      }

      button.addEventListener('click', function () {
        goToPage(page);
      });

      item.appendChild(button);
      pageList.appendChild(item);
    }
  }

  /* ---------- Show the services ---------- */

  function render() {
    renderActiveFilters();

    const matching = getMatchingServices();
    const total = matching.length;
    const pageCount = Math.max(1, Math.ceil(total / servicesPerPage));

    if (currentPage > pageCount) {
      currentPage = pageCount;
    }

    const start = (currentPage - 1) * servicesPerPage;
    const end = Math.min(start + servicesPerPage, total);

    // Empty the list, then add the cards for this page in order
    list.innerHTML = '';

    matching.slice(start, end).forEach(function (entry) {
      list.appendChild(entry.card);
    });

    // No results
    emptyMessage.hidden = total > 0;
    list.hidden = total === 0;

    if (total === 0) {
      status.textContent = '';
    } else {
      status.textContent = tools.dataset.showing
        .replace('{from}', start + 1)
        .replace('{to}', end)
        .replace('{total}', total);
    }

    // Pages
    pagination.hidden = pageCount < 2;
    prevButton.disabled = currentPage === 1;
    nextButton.disabled = currentPage === pageCount;
    pageSummary.textContent = tools.dataset.pageOf
      .replace('{page}', currentPage)
      .replace('{count}', pageCount);
    buildPageButtons(pageCount);
  }

  function goToPage(page) {
    currentPage = page;
    render();

    // Start reading from the top of the list again
    status.scrollIntoView({ block: 'start' });
  }

  /* ---------- Chips ---------- */

  // Pressing a chip adds its type; pressing it again removes it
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

  // Pressed chips are filled in and show an x;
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

  // Ticking a type in the filter box works the same as pressing its pill
  typeChecks.forEach(function (check) {
    check.addEventListener('change', function () {
      toggleCategory(check.value);
      currentPage = 1;
      render();
    });
  });

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      toggleCategory(chip.dataset.chip);
      currentPage = 1;
      render();
    });
  });

  /* ---------- Search and filters ---------- */

  // Results change only when Search is pressed (as on the home page).
  // When the box is emptied, every service shows again straight away.
  searchInput.addEventListener('input', function () {
    if (searchInput.value.trim() === '') {
      currentPage = 1;
      render();
    }
  });

  searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    currentPage = 1;
    render();
    status.focus();
  });

  [placeSelect, durationSelect, stepFreeCheckbox, sortSelect].forEach(function (control) {
    control.addEventListener('change', function () {
      currentPage = 1;
      render();
    });
  });

  // Clear filters: no types, place or length and step-free off.
  // The search words and the sort order stay.
  function clearBoxFilters() {
    selectedCategories = [];
    updateChips();
    placeSelect.value = '';
    durationSelect.value = '';
    stepFreeCheckbox.checked = false;
    currentPage = 1;
    render();
  }

  // Used when nothing is found: also empties the search and goes
  // back to name order, which shows every service
  function clearEverything() {
    searchInput.value = '';
    sortSelect.value = 'name';
    clearBoxFilters();
  }

  clearButton.addEventListener('click', clearBoxFilters);

  clearAllButton.addEventListener('click', function () {
    clearBoxFilters();
    toggleButton.focus();
  });

  clearEmptyButton.addEventListener('click', function () {
    clearEverything();
    searchInput.focus();
  });

  prevButton.addEventListener('click', function () {
    goToPage(currentPage - 1);
  });

  nextButton.addEventListener('click', function () {
    goToPage(currentPage + 1);
  });

  /* ---------- Start values from the address ---------- */

  // e.g. services/?q=yoga from the home page search,
  // or services/?category=family
  const params = new URLSearchParams(window.location.search);
  const query = params.get('q');
  const category = params.get('category');

  if (query !== null) {
    searchInput.value = query;
  }

  if (category !== null && data.categories[category]) {
    toggleCategory(category);
  }

  // The status line can take focus after a search, so screen reader
  // and keyboard users land on the results
  status.setAttribute('tabindex', '-1');

  render();

  /* ---------- Service window ---------- */

  const dialog = document.querySelector('[data-service-dialog]');
  const dialogPhoto = dialog.querySelector('[data-dialog-photo]');
  const dialogCategory = dialog.querySelector('[data-dialog-category]');
  const dialogTitle = dialog.querySelector('[data-dialog-title]');
  const dialogSummary = dialog.querySelector('[data-dialog-summary]');
  const dialogDescription = dialog.querySelector('[data-dialog-description]');
  const dialogDetails = dialog.querySelector('[data-dialog-details]');
  const detailWho = dialog.querySelector('[data-detail-who]');
  const detailLength = dialog.querySelector('[data-detail-length]');
  const detailPlace = dialog.querySelector('[data-detail-place]');
  const detailAccess = dialog.querySelector('[data-detail-access]');
  const detailBring = dialog.querySelector('[data-detail-bring]');
  const noSessionsMessage = dialog.querySelector('[data-dialog-none]');
  // The Book and Contact buttons are under the service name and at the bottom
  const bookLinks = dialog.querySelectorAll('[data-dialog-book]');
  const contactLinks = dialog.querySelectorAll('[data-dialog-contact]');
  const closeButtons = dialog.querySelectorAll('[data-close-dialog]');

  // The button that opened the window, so focus can go back to it
  let openedFrom = null;

  function openService(service, button) {
    const entry = services.find(function (item) {
      return item.service.id === service.id;
    });

    dialogPhoto.src = photoUrl(service);
    dialogCategory.textContent = data.categories[service.category][lang];
    dialogTitle.textContent = service.title[lang];
    dialogSummary.textContent = service.summary[lang];
    dialogDescription.textContent = service.description[lang];
    dialogDetails.textContent = service.details[lang];

    detailWho.textContent = service.audience[lang];
    detailLength.textContent = tools.dataset.minutes.replace('{n}', service.length);
    detailPlace.textContent = data.places[service.place][lang];
    detailAccess.textContent = describeAccess(service);
    detailBring.textContent = service.bring[lang];

    // Services with sessions link to their dates on the Events page;
    // services without any link to Contact instead (FR3)
    noSessionsMessage.hidden = entry.hasSessions;

    bookLinks.forEach(function (bookLink) {
      bookLink.hidden = !entry.hasSessions;
    });

    contactLinks.forEach(function (contactLink) {
      contactLink.hidden = entry.hasSessions;
    });

    if (entry.hasSessions) {
      let bookUrl = eventsUrl + '?event=' + encodeURIComponent(service.id);

      if (window.HubLinks) {
        bookUrl = window.HubLinks.addIndex(bookUrl);
      }

      bookLinks.forEach(function (bookLink) {
        bookLink.setAttribute('href', bookUrl);
      });
    }

    openedFrom = button;
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  closeButtons.forEach(function (closeButton) {
    closeButton.addEventListener('click', function () {
      dialog.close();
    });
  });

  // Clicking the dark area outside the window also closes it
  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  // Escape closes the window by itself; afterwards focus goes back to the card
  dialog.addEventListener('close', function () {
    if (openedFrom) {
      openedFrom.focus();
    }
  });
})();
