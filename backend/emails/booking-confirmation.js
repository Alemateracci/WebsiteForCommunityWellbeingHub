/*
  Booking confirmation email
  Purpose: builds the email sent after a booking is saved, in the language of the booking page.
  It has the event, date, time, place, what to bring, the reference and the cancellation link.
  Every email has two versions in one message:
  - text: plain text that every email program can show and screen readers read easily
  - html: the same content with simple formatting (headings, a table, a cancel button)
  The shared pieces (Hub details, event details, HTML frame) are in email-parts.js.
*/

const parts = require('./email-parts');

/* ---------- Texts in each language ---------- */

const texts = {
  en: {
    subject: 'Booking confirmed: {event}, {date} ({reference})',
    heading: 'Your place is booked',
    helloMe: 'Hello {name},',
    helloOther: 'Hello,',
    introMe: 'Thank you for booking. Your place is saved and you do not need to do anything else.',
    introOther: 'Thank you for booking a place for {name}. The place is saved and you do not need to do anything else.',
    event: 'Event',
    date: 'Date',
    time: 'Time',
    minutes: '{minutes} minutes',
    place: 'Place',
    bring: 'Bring',
    reference: 'Booking reference',
    price: 'Price',
    free: 'Free',
    referenceNote: 'Keep this email. If you call us, tell us your booking reference.',
    cancelHeading: 'Cannot come?',
    cancelText: 'Please cancel your booking, so someone else can have the place. The link works until the event starts.',
    cancelButton: 'Cancel my booking',
    questions: 'Questions? Call us on {phone} or write to {email}.',
    footer: 'You get this email because a place was booked on the Community Wellbeing Hub website with this email address.'
  },
  pl: {
    subject: 'Rezerwacja potwierdzona: {event}, {date} ({reference})',
    heading: 'Twoje miejsce jest zarezerwowane',
    helloMe: 'Dzień dobry {name},',
    helloOther: 'Dzień dobry,',
    introMe: 'Dziękujemy za rezerwację. Miejsce jest zapisane i nie musisz robić nic więcej.',
    introOther: 'Dziękujemy za zarezerwowanie miejsca dla: {name}. Miejsce jest zapisane i nie musisz robić nic więcej.',
    event: 'Wydarzenie',
    date: 'Data',
    time: 'Godzina',
    minutes: '{minutes} minut',
    place: 'Miejsce',
    bring: 'Co zabrać',
    reference: 'Numer rezerwacji',
    price: 'Cena',
    free: 'Bezpłatnie',
    referenceNote: 'Zachowaj ten e-mail. Jeśli do nas dzwonisz, podaj numer rezerwacji.',
    cancelHeading: 'Nie możesz przyjść?',
    cancelText: 'Anuluj rezerwację, aby ktoś inny mógł zająć to miejsce. Link działa do rozpoczęcia wydarzenia.',
    cancelButton: 'Anuluj moją rezerwację',
    questions: 'Pytania? Zadzwoń pod numer {phone} lub napisz na {email}.',
    footer: 'Otrzymujesz ten e-mail, ponieważ na stronie Community Wellbeing Hub zarezerwowano miejsce z użyciem tego adresu e-mail.'
  },
  uk: {
    subject: 'Бронювання підтверджено: {event}, {date} ({reference})',
    heading: 'Ваше місце заброньовано',
    helloMe: 'Вітаємо, {name}!',
    helloOther: 'Вітаємо!',
    introMe: 'Дякуємо за бронювання. Місце збережено, більше нічого робити не потрібно.',
    introOther: 'Дякуємо, що забронювали місце для: {name}. Місце збережено, більше нічого робити не потрібно.',
    event: 'Подія',
    date: 'Дата',
    time: 'Час',
    minutes: '{minutes} хв',
    place: 'Місце',
    bring: 'Що взяти',
    reference: 'Номер бронювання',
    price: 'Ціна',
    free: 'Безкоштовно',
    referenceNote: 'Збережіть цей лист. Якщо телефонуєте нам, назвіть номер бронювання.',
    cancelHeading: 'Не можете прийти?',
    cancelText: 'Скасуйте бронювання, щоб місце могла зайняти інша людина. Посилання діє до початку події.',
    cancelButton: 'Скасувати моє бронювання',
    questions: 'Є запитання? Телефонуйте {phone} або пишіть на {email}.',
    footer: 'Ви отримали цей лист, бо на сайті Community Wellbeing Hub забронювали місце з цією адресою електронної пошти.'
  }
};

/* ---------- Building the email ---------- */

// booking: { language, eventId, date, forWhom, name, email, bookerEmail, reference, cancelToken }
// Returns the email, or null when the event is not in mock-data.js
function buildBookingConfirmation(booking) {
  const found = parts.findEvent(booking.eventId, booking.date);

  if (found === null) {
    return null;
  }

  const language = booking.language;
  const words = texts[language];
  const event = found.event;
  const about = parts.describeEvent(found, language, words.minutes);
  const cancelUrl = parts.getPageUrl('cancel', language) + '?token=' + encodeURIComponent(booking.cancelToken);

  // Greeting and first sentence: for yourself, or for someone else
  let hello = parts.fill(words.helloMe, { name: booking.name });
  let intro = words.introMe;

  if (booking.forWhom === 'other') {
    hello = words.helloOther;
    intro = parts.fill(words.introOther, { name: booking.name });
  }

  // The details, in the order they are shown
  const details = [
    [words.event, about.title],
    [words.date, about.longDate],
    [words.time, about.time],
    [words.place, about.place]
  ];

  if (event.bring && event.bring[language]) {
    details.push([words.bring, event.bring[language]]);
  }

  if (event.free) {
    details.push([words.price, words.free]);
  }

  details.push([words.reference, booking.reference]);

  const subject = parts.fill(words.subject, {
    event: about.title,
    date: about.subjectDate,
    reference: booking.reference
  });

  const questions = parts.fill(words.questions, { phone: parts.hub.phone, email: parts.hub.email });

  /* Plain text version */

  let textLines = [hello, '', intro, ''];

  textLines = textLines.concat(parts.buildTextDetails(details));
  textLines.push('');
  textLines.push(words.referenceNote);
  textLines.push('');
  textLines.push(words.cancelHeading);
  textLines.push(words.cancelText);
  textLines.push(cancelUrl);
  textLines.push('');
  textLines.push(questions);
  textLines.push('');
  textLines.push('--');
  textLines.push(parts.hub.name);
  textLines.push(parts.hub.address);
  textLines.push(words.footer);

  /* HTML version */

  const html = parts.buildHtml({
    language: language,
    subject: subject,
    heading: words.heading,
    hello: hello,
    intro: intro,
    details: details,
    after: parts.paragraph(words.referenceNote)
      + parts.smallHeading(words.cancelHeading)
      + parts.paragraph(words.cancelText)
      + parts.button(words.cancelButton, cancelUrl),
    questions: questions,
    footer: words.footer
  });

  const recipients = parts.getRecipients(booking);

  return {
    to: recipients.to,
    cc: recipients.cc,
    replyTo: parts.hub.email,
    subject: subject,
    text: textLines.join('\n'),
    html: html
  };
}

module.exports = {
  buildBookingConfirmation: buildBookingConfirmation
};
