/* =========================================================
   validate.js – checks for form fields (booking, contact, support)
   Each field says what it should contain with data-format:
   - name:    first name and surname, each starting with a capital
              letter, e.g. "Anna Kowalska" (Polish and Ukrainian
              letters are allowed, and double surnames with "-")
   - email:   something@something.domain, e.g. "anna@example.com"
   - phone:   a plus, the country code and 9 digits, spaces allowed,
              e.g. "+48 600 123 456"
   - message: at least 10 characters
   A required field that is empty gets its data-error message; a field
   with the wrong format gets its data-error-format message. Optional
   fields are only checked when something was typed in them.
   The server checks everything again later, because checks in the
   browser can be skipped.
   ========================================================= */
window.HubValidate = (function () {
  /* ---------- The rules ---------- */

  // \p{Lu} is any capital letter and \p{L} any letter, in any alphabet,
  // so Ł, Ż, Ш and Є are accepted too
  const namePattern = /^\p{Lu}[\p{L}'’.-]*(\s+\p{Lu}[\p{L}'’.-]*)+$/u;

  // No spaces, one @, and a dot with at least two letters after it
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // A plus, a country code of 1 to 3 digits and then 9 digits
  const phonePattern = /^\+\d{1,3}\d{9}$/;

  const shortestMessage = 10;

  function isValidName(value) {
    return namePattern.test(value);
  }

  function isValidEmail(value) {
    return emailPattern.test(value);
  }

  // Spaces and dashes between the digits are allowed, e.g. "+48 600-123-456"
  function isValidPhone(value) {
    const digitsOnly = value.replace(/[\s-]/g, '');

    return phonePattern.test(digitsOnly);
  }

  function isValidMessage(value) {
    return value.length >= shortestMessage;
  }

  function matchesFormat(format, value) {
    if (format === 'name') {
      return isValidName(value);
    }

    if (format === 'email') {
      return isValidEmail(value);
    }

    if (format === 'phone') {
      return isValidPhone(value);
    }

    if (format === 'message') {
      return isValidMessage(value);
    }

    return true;
  }

  /* ---------- Checking one field ---------- */

  // Returns the error message for the field, or '' when it is fine
  function getProblem(field) {
    if (field.type === 'checkbox') {
      if (field.required && !field.checked) {
        return field.dataset.error;
      }

      return '';
    }

    const value = field.value.trim();

    if (value === '') {
      if (field.required) {
        return field.dataset.error;
      }

      return '';
    }

    const format = field.dataset.format;

    if (format && !matchesFormat(format, value)) {
      return field.dataset.errorFormat;
    }

    return '';
  }

  return {
    getProblem: getProblem,
    isValidName: isValidName,
    isValidEmail: isValidEmail,
    isValidPhone: isValidPhone
  };
})();
