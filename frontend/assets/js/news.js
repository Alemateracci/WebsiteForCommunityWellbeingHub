/* =========================================================
   news.js – News page
   The stories are written in the HTML. This script lets visitors:
   - filter by category and by a date range
   - sort newest or oldest first
   - move between pages (6 stories per page)
   - open and close the filters on phones
   Without JavaScript all stories are shown and the filters are hidden.
   Opening a story in more detail is added later.
   ========================================================= */
(function () {
  const list = document.querySelector('[data-news-list]');

  if (!list) {
    return;
  }

  const storiesPerPage = 6;

  const filters = document.querySelector('[data-news-filters]');
  const categorySelect = filters.querySelector('[data-filter-category]');
  const fromInput = filters.querySelector('[data-filter-from]');
  const toInput = filters.querySelector('[data-filter-to]');
  const sortSelect = filters.querySelector('[data-sort]');
  const status = document.querySelector('[data-news-status]');
  const emptyMessage = document.querySelector('[data-news-empty]');
  const clearButton = filters.querySelector('[data-clear]');
  const clearEmptyButton = document.querySelector('[data-clear-empty]');
  const toggleButton = filters.querySelector('[data-filter-toggle]');
  const filterPanel = filters.querySelector('[data-filter-panel]');
  const filterCount = filters.querySelector('[data-filter-count]');
  const pagination = document.querySelector('[data-pagination]');
  const pageList = pagination.querySelector('[data-pages]');
  const prevButton = pagination.querySelector('[data-prev]');
  const nextButton = pagination.querySelector('[data-next]');

  const allStories = Array.from(list.querySelectorAll('[data-news-item]'));
  let currentPage = 1;

  // The filters need JavaScript, so they are only shown now
  filters.hidden = false;

  /* ---------- Filters button on phones ---------- */

  // On phones the filter box is closed until the visitor opens it
  toggleButton.addEventListener('click', function () {
    const isOpen = toggleButton.getAttribute('aria-expanded') === 'true';

    toggleButton.setAttribute('aria-expanded', String(!isOpen));

    if (isOpen) {
      filterPanel.classList.remove('is-open');
    } else {
      filterPanel.classList.add('is-open');
    }
  });

  // Shows how many filters are in use, e.g. "Filters (2)",
  // so it is clear even when the box is closed
  function updateFilterCount() {
    let count = 0;

    if (categorySelect.value !== '') {
      count = count + 1;
    }

    if (fromInput.value !== '') {
      count = count + 1;
    }

    if (toInput.value !== '') {
      count = count + 1;
    }

    if (count > 0) {
      filterCount.textContent = ' (' + count + ')';
    } else {
      filterCount.textContent = '';
    }
  }

  /* ---------- Which stories match the filters ---------- */

  function getMatchingStories() {
    const category = categorySelect.value;
    const from = fromInput.value;
    const to = toInput.value;

    // Dates are written as "YYYY-MM-DD", so they can be compared as text
    const matching = allStories.filter(function (story) {
      if (category !== '' && story.dataset.category !== category) {
        return false;
      }

      if (from !== '' && story.dataset.date < from) {
        return false;
      }

      if (to !== '' && story.dataset.date > to) {
        return false;
      }

      return true;
    });

    matching.sort(function (a, b) {
      if (sortSelect.value === 'oldest') {
        return a.dataset.date.localeCompare(b.dataset.date);
      }

      return b.dataset.date.localeCompare(a.dataset.date);
    });

    return matching;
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
      button.setAttribute('aria-label', filters.dataset.pageLabel + ' ' + page);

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

  /* ---------- Show the stories ---------- */

  function render() {
    updateFilterCount();

    const matching = getMatchingStories();
    const total = matching.length;
    const pageCount = Math.max(1, Math.ceil(total / storiesPerPage));

    if (currentPage > pageCount) {
      currentPage = pageCount;
    }

    const start = (currentPage - 1) * storiesPerPage;
    const end = Math.min(start + storiesPerPage, total);

    // Hide every story, then show the ones on this page in the right order
    allStories.forEach(function (story) {
      story.hidden = true;
    });

    matching.slice(start, end).forEach(function (story) {
      story.hidden = false;
      list.appendChild(story);
    });

    // No results
    emptyMessage.hidden = total > 0;

    if (total === 0) {
      status.textContent = '';
    } else {
      status.textContent = filters.dataset.showing
        .replace('{from}', start + 1)
        .replace('{to}', end)
        .replace('{total}', total);
    }

    // Pages
    pagination.hidden = pageCount < 2;
    prevButton.disabled = currentPage === 1;
    nextButton.disabled = currentPage === pageCount;
    buildPageButtons(pageCount);
  }

  function goToPage(page) {
    currentPage = page;
    render();

    // Start reading from the top of the list again
    status.scrollIntoView({ block: 'start' });
  }

  /* ---------- Events ---------- */

  // Any change to a filter starts again from page 1
  [categorySelect, fromInput, toInput, sortSelect].forEach(function (control) {
    control.addEventListener('change', function () {
      currentPage = 1;
      render();
    });
  });

  // Clear filters: back to all categories, no dates and newest first
  function clearFilters() {
    categorySelect.value = '';
    fromInput.value = '';
    toInput.value = '';
    sortSelect.value = 'newest';
    currentPage = 1;
    render();
  }

  clearButton.addEventListener('click', clearFilters);

  clearEmptyButton.addEventListener('click', function () {
    clearFilters();
    categorySelect.focus();
  });

  prevButton.addEventListener('click', function () {
    goToPage(currentPage - 1);
  });

  nextButton.addEventListener('click', function () {
    goToPage(currentPage + 1);
  });

  render();
})();
