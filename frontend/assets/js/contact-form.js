/* =========================================================
   contact-form.js – contact form (Contact page and Support page)
   Prototype: only checks that required fields are not empty and that
   the privacy policy and data use boxes are ticked.
   - A field is checked when the visitor leaves it, not on every key (NFR13)
   - Errors appear under the field and in a summary at the top that
     links to each field (AR1)
   - What the visitor typed is never cleared after an error
   Sending the message, other checks and sanitisation are added
   later in the back end.
   ========================================================= */
(function () {
  const forms = document.querySelectorAll('[data-contact-form]');

  forms.forEach(function (form) {
    const summary = form.querySelector('[data-error-summary]');
    const summaryList = form.querySelector('[data-error-list]');
    const success = form.querySelector('[data-success]');
    const requiredFields = form.querySelectorAll('[required]');

    /* ---------- Helpers ---------- */

    // A text field is empty when it has no text; a checkbox when it is not ticked
    function isEmpty(field) {
      if (field.type === 'checkbox') {
        return !field.checked;
      }

      return field.value.trim() === '';
    }

    function getErrorElement(field) {
      return document.getElementById(field.id + '-error');
    }

    // Links the field to its hint and, when shown, its error message
    function setDescribedBy(field, withError) {
      const ids = [];
      const hint = document.getElementById(field.id + '-hint');

      if (hint) {
        ids.push(hint.id);
      }

      if (withError) {
        ids.push(field.id + '-error');
      }

      if (ids.length > 0) {
        field.setAttribute('aria-describedby', ids.join(' '));
      } else {
        field.removeAttribute('aria-describedby');
      }
    }

    function showError(field) {
      const error = getErrorElement(field);

      error.querySelector('span').textContent = field.dataset.error;
      error.hidden = false;

      field.setAttribute('aria-invalid', 'true');
      setDescribedBy(field, true);
    }

    function clearError(field) {
      const error = getErrorElement(field);

      error.hidden = true;

      field.removeAttribute('aria-invalid');
      setDescribedBy(field, false);
    }

    // Returns true when the field is filled in
    function checkField(field) {
      if (isEmpty(field)) {
        showError(field);
        return false;
      }

      clearError(field);
      return true;
    }

    /* ---------- Check each field when the visitor leaves it ---------- */

    requiredFields.forEach(function (field) {
      // Only check after the visitor has typed something (or ticked a box),
      // so moving through the form with Tab does not show errors straight away
      function onChange() {
        field.dataset.touched = 'true';

        // Remove the error as soon as the field is filled in or ticked
        if (field.getAttribute('aria-invalid') === 'true' && !isEmpty(field)) {
          clearError(field);
        }
      }

      field.addEventListener('input', onChange);
      field.addEventListener('change', onChange);

      field.addEventListener('blur', function () {
        if (field.dataset.touched === 'true') {
          checkField(field);
        }
      });
    });

    /* ---------- Error summary ---------- */

    function showSummary(emptyFields) {
      summaryList.innerHTML = '';

      emptyFields.forEach(function (field) {
        const item = document.createElement('li');
        const fieldLink = document.createElement('a');

        fieldLink.href = '#' + field.id;
        fieldLink.textContent = field.dataset.error;

        // Move straight into the field when the link is used
        fieldLink.addEventListener('click', function (event) {
          event.preventDefault();
          field.focus();
        });

        item.appendChild(fieldLink);
        summaryList.appendChild(item);
      });

      summary.hidden = false;
      summary.focus();
    }

    /* ---------- Send ---------- */

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      success.hidden = true;

      const emptyFields = [];

      requiredFields.forEach(function (field) {
        const isFilled = checkField(field);

        if (!isFilled) {
          emptyFields.push(field);
        }
      });

      if (emptyFields.length > 0) {
        showSummary(emptyFields);
        return;
      }

      // Everything is filled in. For now the message is not sent anywhere;
      // the back end will do that later.
      summary.hidden = true;
      form.reset();

      requiredFields.forEach(function (field) {
        delete field.dataset.touched;
      });

      success.hidden = false;
      success.focus();
    });
  });
})();
