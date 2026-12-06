/*
  Booking cancelled email
  Purpose: builds the email sent after a booking is cancelled with the link from the
  confirmation email, in the language of the booking. It confirms which booking was
  cancelled and links to the Events page in case the person wants to book again.
  Plain text and HTML in one message, like the confirmation email.
  The shared pieces (Hub details, event details, HTML frame) are in email-parts.js.
*/

const parts = require('./email-parts');

/* ---------- Texts in each language ---------- */

const texts = {
  en: {
    subject: 'Booking cancelled: {event}, {date} ({reference})',
    heading: 'Your booking is cancelled',
    helloMe: 'Hello {name},',
    helloOther: 'Hello,',
    introMe: 'Your booking is cancelled and your place is now free for someone else. You do not need to do anything else.',
    introOther: 'The booking for {name} is cancelled and the place is now free for someone else. You do not need to do anything else.',
    event: 'Event',
    date: 'Date',
    time: 'Time',
    minutes: '{minutes} minutes',
    place: 'Place',
    reference: 'Booking reference',
    againHeading: 'Changed your mind?',
    againText: 'You can book again on our website if places are still available.',
    againButton: 'See the events',
    questions: 'Questions? Call us on {phone} or write to {email}.',
    footer: 'You get this email because a booking made with this email address was cancelled on the Community Wellbeing Hub website.'
  },
  pl: {
    subject: 'Rezerwacja anulowana: {event}, {date} ({reference})',
    heading: 'Twoja rezerwacja została anulowana',
    helloMe: 'Dzień dobry {name},',
    helloOther: 'Dzień dobry,',
    introMe: 'Twoja rezerwacja została anulowana, a miejsce jest teraz wolne dla kogoś innego. Nie musisz robić nic więcej.',
    introOther: 'Rezerwacja dla: {name} została anulowana, a miejsce jest teraz wolne dla kogoś innego. Nie musisz robić nic więcej.',
    event: 'Wydarzenie',
    date: 'Data',
    time: 'Godzina',
    minutes: '{minutes} minut',
    place: 'Miejsce',
    reference: 'Numer rezerwacji',
    againHeading: 'Zmiana planów?',
    againText: 'Możesz zarezerwować ponownie na naszej stronie, jeśli są jeszcze wolne miejsca.',
    againButton: 'Zobacz wydarzenia',
    questions: 'Pytania? Zadzwoń pod numer {phone} lub napisz na {email}.',
    footer: 'Otrzymujesz ten e-mail, ponieważ na stronie Community Wellbeing Hub anulowano rezerwację dokonaną z użyciem tego adresu e-mail.'
  },
  uk: {
    subject: 'Бронювання скасовано: {event}, {date} ({reference})',
    heading: 'Ваше бронювання скасовано',
    helloMe: 'Вітаємо, {name}!',
    helloOther: 'Вітаємо!',
    introMe: 'Ваше бронювання скасовано, і місце тепер вільне для іншої людини. Більше нічого робити не потрібно.',
    introOther: 'Бронювання для: {name} скасовано, і місце тепер вільне для іншої людини. Більше нічого робити не потрібно.',
    event: 'Подія',
    date: 'Дата',
    time: 'Час',
    minutes: '{minutes} хв',
    place: 'Місце',
    reference: 'Номер бронювання',
    againHeading: 'Передумали?',
    againText: 'Ви можете забронювати знову на нашому сайті, якщо ще є вільні місця.',
    againButton: 'Переглянути події',
    questions: 'Є запитання? Телефонуйте {phone} або пишіть на {email}.',
    footer: 'Ви отримали цей лист, бо на сайті Community Wellbeing Hub скасували бронювання, зроблене з цією адресою електронної пошти.'
  }
};

/* ---------- Building the email ---------- */

// booking: { language, eventId, date, forWhom, name, email, bookerEmail, reference }
// Returns the email, or null when the event is not in mock-data.js
function buildBookingCancelled(booking) {
  const found = parts.findEvent(booking.eventId, booking.date);

  if (found === null) {
    return null;
  }

  const language = booking.language;
  const words = texts[language];
  const about = parts.describeEvent(found, language, words.minutes);
  const eventsUrl = parts.getPageUrl('events', language);

  // Greeting and first sentence: for yourself, or for someone else
  let hello = parts.fill(words.helloMe, { name: booking.name });
  let intro = words.introMe;

  if (booking.forWhom === 'other') {
    hello = words.helloOther;
    intro = parts.fill(words.introOther, { name: booking.name });
  }

  const details = [
    [words.event, about.title],
    [words.date, about.longDate],
    [words.time, about.time],
    [words.place, about.place],
    [words.reference, booking.reference]
  ];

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
  textLines.push(words.againHeading);
  textLines.push(words.againText);
  textLines.push(eventsUrl);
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
    after: parts.smallHeading(words.againHeading)
      + parts.paragraph(words.againText)
      + parts.button(words.againButton, eventsUrl),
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
  buildBookingCancelled: buildBookingCancelled
};
