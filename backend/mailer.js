/*
  Mailer – sending emails with Nodemailer to Ethereal
  Purpose: one place that sends every email of the Hub (booking confirmation and
  cancellation). The contact form does not send emails: it only checks the fields in the browser.
  - Ethereal is a free test mail service from the makers of Nodemailer: it accepts emails
    like a real mail server but never delivers them, so no mail account is needed.
  - The Ethereal account is made automatically on the first start, saved in
    backend/data/ethereal-account.json and used again on the next starts, so the login
    stays the same (a new one is made if Ethereal deleted it).
  - Every sent email gets a preview link that is printed in the terminal.
  - When Ethereal cannot be reached (no internet), the email is printed in the terminal.
  Emails are sent after the booking is saved, so a slow or unreachable Ethereal
  never stops a booking. A problem is written to the terminal and the website carries on.
*/

const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

// Saved Ethereal login (the data folder is not pushed to GitHub)
const etherealFile = path.join(__dirname, 'data', 'ethereal-account.json');

// Sender shown in the inbox
const mailFrom = 'Community Wellbeing Hub <no-reply@wellbeinghub.example>';

// 'ethereal' or 'terminal', chosen by setUp()
let mode = '';
let transport = null;

// The choosing runs only once, even when an email is sent while it is still running
let choosing = null;

/* ---------- Ethereal account ---------- */

// The Ethereal account saved last time, or null when there is none
function readSavedAccount() {
  try {
    return JSON.parse(fs.readFileSync(etherealFile, 'utf8'));
  } catch (error) {
    return null;
  }
}

function saveAccount(account) {
  const saved = {
    user: account.user,
    pass: account.pass,
    smtp: account.smtp
  };

  fs.mkdirSync(path.dirname(etherealFile), { recursive: true });
  fs.writeFileSync(etherealFile, JSON.stringify(saved, null, 2));
}

function makeEtherealTransport(account) {
  return nodemailer.createTransport({
    host: account.smtp.host,
    port: account.smtp.port,
    secure: account.smtp.secure,
    auth: {
      user: account.user,
      pass: account.pass
    }
  });
}

// Ethereal test inbox: the saved account if it still works, otherwise a new one
async function useEthereal() {
  let account = readSavedAccount();
  let isWorking = false;

  if (account !== null) {
    transport = makeEtherealTransport(account);

    try {
      await transport.verify();
      isWorking = true;
    } catch (error) {
      isWorking = false;
    }
  }

  if (!isWorking) {
    account = await nodemailer.createTestAccount();
    transport = makeEtherealTransport(account);
    saveAccount(account);
  }

  mode = 'ethereal';

  console.log('Emails: Ethereal test inbox (nothing is really delivered)');
  console.log('  Log in at https://ethereal.email/login to see all emails');
  console.log('  Username: ' + account.user);
  console.log('  Password: ' + account.pass);
}

// Ethereal, or the terminal when Ethereal cannot be reached
async function chooseHowToSend() {
  try {
    await useEthereal();
  } catch (error) {
    mode = 'terminal';
    console.log('Emails: Ethereal could not be reached (' + error.message + '),');
    console.log('  so emails are printed here in the terminal instead.');
  }
}

// Called when the server starts, and again before every email (it only chooses the first time)
function setUp() {
  if (choosing === null) {
    choosing = chooseHowToSend();
  }

  return choosing;
}

/* ---------- Sending ---------- */

// Prints the whole email when Ethereal cannot be reached
function printEmail(email) {
  console.log('');
  console.log('----- Email (not sent, printed here) -----');
  console.log('To: ' + email.to);

  if (email.cc) {
    console.log('Cc: ' + email.cc);
  }

  console.log('Subject: ' + email.subject);
  console.log('');
  console.log(email.text);
  console.log('------------------------------------------');
}

// Sends one email: { to, cc, replyTo, subject, text, html }
// Never throws: a problem is written to the terminal, so the caller does not have to wait or check
async function send(email) {
  // The server may be asked to send before the choosing has finished
  await setUp();

  if (mode === 'terminal') {
    printEmail(email);
    return;
  }

  const message = {
    from: mailFrom,
    to: email.to,
    subject: email.subject,
    text: email.text,
    html: email.html
  };

  if (email.cc) {
    message.cc = email.cc;
  }

  if (email.replyTo) {
    message.replyTo = email.replyTo;
  }

  try {
    const result = await transport.sendMail(message);

    console.log('Email sent: ' + email.subject);
    console.log('  To: ' + email.to);

    // Link to this one email in the Ethereal inbox
    const previewUrl = nodemailer.getTestMessageUrl(result);

    if (previewUrl) {
      console.log('  Preview: ' + previewUrl);
    }
  } catch (error) {
    console.error('Email not sent: ' + email.subject);
    console.error('  ' + error.message);
  }
}

module.exports = {
  setUp: setUp,
  send: send
};
