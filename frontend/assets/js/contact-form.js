/* =========================================================
   contact-form.js – contact form (Contact page and Support page)
   Checks that required fields are not empty, that the privacy policy
   and data use boxes are ticked, and that the name, email, phone and
   message have the right format (rules in validate.js).
   - A field is checked when the visitor leaves it, not on every key (NFR13)
   - Errors appear under the field and in a summary at the top that
     links to each field (AR1)
   - What the visitor typed is never cleared after an error
   The message is not sent anywhere yet.
   ========================================================= */
(function () {
  const forms = document.querySelectorAll('[data-contact-form]');

  forms.forEach(function (form) {
    const summary = form.querySelector('[data-error-summary]');
    const summaryList = form.querySelector('[data-error-list]');
    const success = form.querySelector('[data-success]');
    // Required fields and optional fields with a format, e.g. the phone
    const checkedFields = form.querySelectorAll('[required], [data-format]');

    /* ---------- Helpers ---------- */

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

    function showError(field, message) {
      const error = getErrorElement(field);

      error.querySelector('span').textContent = message;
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

    // Returns true when the field is filled in correctly
    function checkField(field) {
      const problem = window.HubValidate.getProblem(field);

      if (problem !== '') {
        showError(field, problem);
        return false;
      }

      clearError(field);
      return true;
    }

    /* ---------- Check each field when the visitor leaves it ---------- */

    // If the visitor leaves a field by clicking something (Send, a
    // checkbox, another field), the check waits until the click has
    // ended. Otherwise an error appearing under the field would push the
    // rest of the form down, and the click would land in the wrong place.
    let isPointerDown = false;
    const waitingFields = [];

    document.addEventListener('pointerdown', function () {
      isPointerDown = true;
    });

    document.addEventListener('pointerup', function () {
      window.setTimeout(function () {
        isPointerDown = false;

        waitingFields.splice(0).forEach(function (field) {
          checkField(field);
        });
      }, 0);
    });

    checkedFields.forEach(function (field) {
      // Only check after the visitor has typed something (or ticked a box),
      // so moving through the form with Tab does not show errors straight away
      function onChange() {
        field.dataset.touched = 'true';

        // Remove the error as soon as the field is filled in correctly
        if (field.getAttribute('aria-invalid') === 'true' && window.HubValidate.getProblem(field) === '') {
          clearError(field);
        }
      }

      field.addEventListener('input', onChange);
      field.addEventListener('change', onChange);

      field.addEventListener('blur', function () {
        if (field.dataset.touched !== 'true') {
          return;
        }

        if (isPointerDown) {
          waitingFields.push(field);
        } else {
          checkField(field);
        }
      });
    });

    /* ---------- Error summary ---------- */

    // In the summary, a format error starts with the name of the field,
    // e.g. "Email address: Enter an email address…"
    function describeProblem(field, problem) {
      const label = document.querySelector('label[for="' + field.id + '"]');

      if (!label || problem !== field.dataset.errorFormat) {
        return problem;
      }

      const fieldName = label.childNodes[0].textContent.trim();

      return fieldName + ': ' + problem;
    }


    function showSummary(wrongFields) {
      summaryList.innerHTML = '';

      wrongFields.forEach(function (field) {
        const item = document.createElement('li');
        const fieldLink = document.createElement('a');

        fieldLink.href = '#' + field.id;
        fieldLink.textContent = describeProblem(field, window.HubValidate.getProblem(field));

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

      const wrongFields = [];

      checkedFields.forEach(function (field) {
        const isCorrect = checkField(field);

        if (!isCorrect) {
          wrongFields.push(field);
        }
      });

      if (wrongFields.length > 0) {
        showSummary(wrongFields);
        return;
      }

      // Everything is filled in correctly. For now the message is not sent anywhere;
      // the back end will do that later.
      summary.hidden = true;
      form.reset();

      checkedFields.forEach(function (field) {
        delete field.dataset.touched;
      });

      success.hidden = false;
      success.focus();
    });
  });
})();
