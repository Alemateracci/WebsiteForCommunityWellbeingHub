/* =========================================================
   support.js – Support page
   - Accordion: each question is a button that opens its answer
   - Search: shows only the questions that contain the words typed
   Without JavaScript all answers are shown and the search is hidden,
   so nothing is lost.
   ========================================================= */
(function () {
  const faq = document.querySelector('[data-faq]');

  if (!faq) {
    return;
  }

  const items = faq.querySelectorAll('[data-faq-item]');
  const topics = faq.querySelectorAll('[data-faq-topic]');

  /* ---------- Accordion ---------- */

  function setOpen(item, isOpen) {
    const button = item.querySelector('[data-faq-button]');
    const answer = document.getElementById(button.getAttribute('aria-controls'));

    button.setAttribute('aria-expanded', String(isOpen));
    answer.hidden = !isOpen;
  }

  items.forEach(function (item) {
    const button = item.querySelector('[data-faq-button]');

    // Answers start closed once JavaScript is running
    setOpen(item, false);

    button.addEventListener('click', function () {
      const isOpen = button.getAttribute('aria-expanded') === 'true';
      setOpen(item, !isOpen);
    });
  });

  /* ---------- Search ---------- */

  const searchForm = document.querySelector('[data-faq-search]');
  const searchInput = searchForm.querySelector('input');
  const status = searchForm.querySelector('[data-faq-status]');
  const emptyMessage = document.querySelector('[data-faq-empty]');
  const clearButton = document.querySelector('[data-faq-clear]');

  // The search needs JavaScript, so it is only shown now
  searchForm.hidden = false;

  // Lower case and without accents, so "dostepnosc" also finds "dostępność"
  function simplify(text) {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/ł/g, 'l');
  }

  function showCount(count) {
    if (count === 1) {
      status.textContent = searchForm.dataset.foundOne;
    } else {
      status.textContent = searchForm.dataset.foundMany.replace('{n}', count);
    }
  }

  function search() {
    const words = simplify(searchInput.value).trim().split(/\s+/).filter(Boolean);
    let found = 0;

    items.forEach(function (item) {
      const text = simplify(item.textContent);

      // A question matches when it contains every word typed
      const matches = words.every(function (word) {
        return text.includes(word);
      });

      item.hidden = !matches;

      if (matches) {
        found = found + 1;
      }
    });

    // Hide a topic heading when none of its questions match
    topics.forEach(function (topic) {
      const visibleItems = topic.querySelectorAll('[data-faq-item]:not([hidden])');
      topic.hidden = visibleItems.length === 0;
    });

    if (words.length === 0) {
      status.textContent = '';
      emptyMessage.hidden = true;
      return;
    }

    showCount(found);
    emptyMessage.hidden = found > 0;
  }

  // The list updates while the visitor types
  searchInput.addEventListener('input', search);

  clearButton.addEventListener('click', function () {
    searchInput.value = '';
    search();
    searchInput.focus();
  });
})();
