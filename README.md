# Community Wellbeing Hub

A fully functional, accessible Community Wellbeing Hub website with service directory, events and booking, built with a user-centred design process for the 505IT HCI module.

## About

The Community Wellbeing Hub website gives local residents one place to find wellbeing services and community events, book a place, contact the Hub and find urgent help. It is designed for people of all ages and levels of digital confidence, is available in English, Polish and Ukrainian, and aims to meet WCAG 2.2 AA.

**Status:** the services and events come from `frontend/assets/js/mock-data.js`, which stays in the front end. The back end (Node.js, Express, SQLite, Nodemailer) saves the bookings in a database, sends the booking confirmation email with a personal cancellation link to the Ethereal test inbox, and cancels the booking when that link is used.

**Contact form.** The contact forms on the Contact and Support pages only check the fields in the browser (`contact-form.js` with `validate.js`) and then show a thank-you message. The message is not sent anywhere: there is no email and nothing is saved, and the back end has no code for it.

## How the website is structured

```
index.html                 entry point – opens the home page in the browser language
robots.txt, sitemap.xml    rules and page list for search engines
llms.txt                   short summary of the Hub for AI tools
.htaccess                  Apache settings (HTTPS, error page, caching, security headers)
backend/                   Node.js server (see "How the back end works")
frontend/
├── favicon.ico, favicon.svg, apple-touch-icon.png   site icon (Hub logo) for browser tabs and search results
├── assets/                shared files used by every page
│   ├── css/               global.css, layout.css, fonts.css + one CSS file per page (document.css for text pages)
│   ├── js/                layout.js, format.js (dates), mock-data.js (services and events) + one script per page (if needed)
│   ├── fonts/             lora/ and nunito/ (self-hosted)
│   └── images/            logo.svg, icons/ (Font Awesome SVG files), home/ (hero photo), about/ (About page photos), news/ (News photos), services/ (service photos)
├── en/                    English pages
│   ├── index.html         home page
│   ├── error.html         error page
│   └── services/index.html, events/index.html, …   one folder per page
├── pl/                    Polish pages (same structure)
└── uk/                    Ukrainian pages (same structure)
```

**Clean URLs.** Each page has its own folder with an `index.html` inside, so addresses look like `/frontend/en/services/` instead of `/frontend/en/services.html`. Links point to the folder. A server (Live Server, GitHub Pages or the back end) opens `index.html` automatically. When the site is opened straight from the files, `layout.js` adds `index.html` to these links so they still work. The home page and the error page are the only files directly in the language folder.

**Assets.** All shared files are in `frontend/assets/`, so every language uses the same styles, scripts, fonts and images:
- `global.css` – global variables (colours, fonts, sizes, spacing), base styles and shared components such as buttons, form fields and cards
- `layout.css` – the header, urgent help banner and footer
- one extra CSS (and JS) file per page, e.g. `error.css` and `error.js`
- fonts and icons are stored in the project instead of being loaded from Google or a CDN, so no visitor data is sent to third parties and the site works offline

**Header and footer.** The header (logo, menu, Book now, language switch, larger text button), the urgent help banner and the footer (help box, contact details, page links, about, help and legal links) are written directly into every HTML file. This means every page works and is readable even without JavaScript, which is better for screen readers and search engines. `layout.js` only adds behaviour: the mobile menu, the larger text button and the clean link fix.

## How to run the front end

No installation is needed.

**Option 1: Open the file directly**
Double-click `index.html` in the project folder. It opens in your browser.

**Option 2: Live Server in VS Code**
1. Open the project folder in VS Code.
2. Install the **Live Server** extension (by Ritwick Dey).
3. Right-click `index.html` → **Open with Live Server**.
4. The site opens at `http://127.0.0.1:5500` and reloads when you save a file.

**Option 3: Local server from the terminal**
Run this in the project folder:
```bash
python3 -m http.server 8000
```
Then open `http://localhost:8000`. Press `Ctrl+C` to stop.

## How to run the back end

The back end runs the whole website from one server: the pages, the bookings API, the emails and the cancellation links. The front end options above still work without it, but then bookings are only simulated in the browser.

### What you need to install

- **Node.js 22 or newer** (it includes **npm**). Download the LTS version from https://nodejs.org and install it with the default options.
- Check that it works by running these two commands in a terminal; both should print a version number:
  ```bash
  node -v
  npm -v
  ```

Nothing else needs to be installed by hand. Express and the other packages are installed by npm in step 3, and the database is a single SQLite file that the server creates by itself, so no database server (such as MySQL) is needed.

### Steps

1. **Get the project.** Download or clone the repository and open a terminal (Terminal on macOS, PowerShell on Windows).
2. **Go to the back end folder** inside the project:
   ```bash
   cd path/to/project/backend
   ```
3. **Install the packages** (only the first time). npm reads `package.json` and downloads Express and the other packages into `backend/node_modules/`. This folder is not in the repository, so this step is always needed:
   ```bash
   npm install
   ```
4. **Create the settings file** from the template:
   ```bash
   cp .env.example .env
   ```
   On Windows (PowerShell) use `copy .env.example .env`.
   The file holds the port, the address of the website and the Hub email address, and all values can stay as they are. It is not in the repository. No mail account is needed: the emails go to a free test inbox (Ethereal), see "Emails" below.
5. **Start the server:**
   ```bash
   npm start
   ```
   The terminal shows the address of the website, the database file and how emails are sent, for example:
   ```
   Community Wellbeing Hub is running at http://localhost:3000
   Database: /…/backend/data/hub.db
   Press Ctrl+C to stop.
   Emails: Ethereal test inbox (nothing is really delivered)
     Log in at https://ethereal.email/login to see all emails
     Username: example.name@ethereal.email
     Password: AbCdEfGh123456
   ```
6. **Open the website** at http://localhost:3000. It opens the home page in the browser language. http://localhost:3000/api/health shows whether the API and the database are running. Bookings only work through this address: opened from the files or Live Server, the booking page says that online booking is not available.
7. **Stop the server** with `Ctrl+C` in the terminal.

### If something does not work

- `command not found: node` or `npm`: Node.js is not installed, or the terminal was open during the installation. Install Node.js and open a new terminal.
- `EADDRINUSE` (port already in use): another program uses port 3000. Change `PORT` in `backend/.env` (for example to `3001`) and open that address instead.
- `Cannot find module 'express'`: step 3 was skipped or run in the wrong folder. Run `npm install` inside `backend/`.
- `npm warn install-scripts … better-sqlite3`: this warning can be ignored. better-sqlite3 already contains the ready-made database engine for macOS, Windows and Linux, so its build script is not needed.
- `Emails: Ethereal could not be reached`: there is no internet connection (or a firewall blocks it). Bookings still work and each email is printed in the terminal instead.

## How the back end works

```
backend/
├── server.js                     starts Express: serves the website, the API and the error page in each language
├── db.js                         opens the SQLite database (data/hub.db) and creates the bookings table
├── shared.js                     uses the front end's mock-data.js and format.js on the server
├── mailer.js                     sends the emails to the Ethereal test inbox
├── routes/api.js                 the API addresses under /api
├── routes/bookings.js            saving a booking (no double bookings) and cancelling it with the link from the email
├── emails/email-parts.js         pieces shared by both emails: Hub details, event details, layout
├── emails/booking-confirmation.js  the booking confirmation email in English, Polish and Ukrainian
├── emails/booking-cancelled.js   the booking cancelled email in English, Polish and Ukrainian
├── .env.example                  settings template (copied to .env, which is not pushed)
└── data/                         created by the server, not pushed: hub.db and the saved Ethereal login
```

**One copy of the data.** The events and the date format are the front end files `mock-data.js` and `format.js`. `shared.js` runs them on the server too, so the website, the server and the emails always use the same events, times and places.

**Validation.** The fields (name, email, phone, message) are checked in the browser with `validate.js`. The server does not check them a second time; it only saves the values with a parameterised query, so typed text can never change the database.

**What happens when someone books:**
1. The booking page sends the form to `POST /api/bookings`. While it waits, the Confirm button shows a spinner and "Booking…".
2. The server checks that the same person is not already booked for that event on that date.
3. It saves the booking with a reference (e.g. `CWH-7K3QXP`) and a secret cancellation token, and answers with the reference. The confirmation page shows it.
4. After answering, it sends the confirmation email, so the visitor never waits for the email. If the email fails, the booking is still saved and the problem is written in the terminal.

**What happens when someone cancels:**
1. The **Cancel my booking** button in the confirmation email opens the cancellation page with a long secret token in the address (`/frontend/en/cancel/?token=…`). Only the person with the email has this link.
2. The page asks the server for the booking (`GET /api/bookings/cancel?token=…`) and shows the event, date and place with the question "Are you sure you want to cancel this booking?". The server only sends back the event and date, never the name or email.
3. **Yes, cancel my booking** sends the token to `POST /api/bookings/cancel`. While it waits, the button shows a spinner and "Cancelling…". The server sets the booking's status to `cancelled` (it stays in the database with the time of cancelling), and the page shows "Your booking has been cancelled". Then the server sends the cancellation email. **No, keep my booking** goes to the home page and changes nothing.
4. Opening the link again shows "This booking is already cancelled". A wrong or incomplete link shows "We could not find this booking". The same person can book the same event again after cancelling.

The confirmation page has no cancel button: cancelling is only possible with the link in the email.

If something goes wrong (no connection, no answer after 15 seconds, the person is already booked, a server problem), the booking page shows a message in the page language and keeps everything that was filled in.

### API

| Address | What it does |
|---|---|
| `GET /api/health` | Shows that the server and the database are running, and how many bookings there are |
| `POST /api/bookings` | Checks for a double booking, saves the booking, answers with the reference, then sends the confirmation email |
| `GET /api/bookings/cancel?token=…` | Gives the event and date of the booking with this cancellation token, for the cancellation page |
| `POST /api/bookings/cancel` | Cancels the booking with this token (`{ "token": "…" }`), then sends the cancellation email |

Every answer is JSON: `{ "ok": true, … }` or `{ "ok": false, "error": "code" }` (`duplicate` and `already_cancelled` with code 409, `not_found` with 404, `server_error` with 500). The page turns the code into a message in English, Polish or Ukrainian.

### Database

The bookings are saved in `backend/data/hub.db`, a single SQLite file the server creates on its first start. To start with an empty database, stop the server and delete the `data` folder.

To look inside:
- **VS Code:** install the **SQLite Viewer** extension and click `backend/data/hub.db`.
- **Terminal** (inside `backend/`):
  ```bash
  node -e "const D=require('better-sqlite3');const d=new D('data/hub.db',{readonly:true});console.table(d.prepare('SELECT id, reference, event_id, session_date, name, email, status, created_at FROM bookings').all())"
  ```

Times in the database (`created_at`) are in UTC, so 10:31 is 11:31 in Poland in winter.

### Emails

All emails go to **Ethereal**, a free test inbox from the makers of Nodemailer. Ethereal accepts emails like a real mail server but never delivers them, so no mail account is needed and any address can be used for testing, even made-up ones. Without internet, the email is printed in the terminal instead.

**The Ethereal login.**
- On the first start the server makes an Ethereal account automatically and saves it in `backend/data/ethereal-account.json`. The next starts use the same account, so the login stays the same. Delete that file to get a new, empty inbox.
- The login is printed every time the server starts (see step 5). Everyone who runs the project gets their own account, because `backend/data/` is not in the repository.

**The developer's test inbox.** The emails sent while testing this project (booking confirmations and cancellations) can be seen in this Ethereal inbox:

| | |
|---|---|
| Login page | https://ethereal.email/login |
| Username | `bb76izjp7mdy2fv2@ethereal.email` |
| Password | `fPvaUqRK8EgqdW7Vea` |

It only contains test bookings with made-up names. Ethereal deletes old emails and unused accounts after a while, so this inbox may be empty or gone later. If the server cannot log in to a saved account any more, it makes a new one and prints the new login.

**Preview one email.** After every booking the terminal shows the subject, who it was sent to and a preview link:
```
Email sent: Booking confirmed: Chair Yoga, Thursday 10 December (CWH-7K3QXP)
  To: anna@example.com
  Preview: https://ethereal.email/message/…
```
Open the link in the browser to see the email as the person would get it.

**See all emails.**
1. Go to https://ethereal.email/login.
2. Enter the username and password from the terminal and press **Log in**.
3. Open **Messages** in the top menu. Every email the server has sent is listed there, newest first. Click one to open it.

Each email can be viewed formatted (as the person would see it), as plain text and as its full source. The **Cancel my booking** button opens the cancellation page of this website, so the server needs to be running when you click it. Ethereal deletes old emails after a while, so take any screenshots soon after sending.

**The booking confirmation email** is sent in the language of the booking page. It has the event, date, time and length, place, what to bring, price, the booking reference and a **Cancel my booking** button with the personal cancellation link. When someone books for another person, it goes to the person who booked, with the attendee in copy (Cc) if their email was given. Replies go to the Hub's address.

**The booking cancelled email** is sent after a booking is cancelled with the link, to the same people and in the same language. It confirms which booking was cancelled (event, date, time, place, reference) and has a **See the events** button in case the person wants to book again.

## Credits

- Fonts: Lora and Nunito (via Fontsource), SIL Open Font License
- Icons: Font Awesome Free 7.3.1 (https://fontawesome.com), CC BY 4.0
- Photos: Pexels (https://www.pexels.com), free to use under the Pexels Licence. Cropped, resized and converted to WebP:
  - home/hero.webp: airamdphoto
  - about/group.webp: Bertelli Fotografia
  - about/learning.webp: cottonbro studio
  - about/social.webp: Edmond Dantès
  - about/active.webp: Olly
  - about/family.webp: Kampus Production
  - about/health.webp: Anthony Shkraba
  - about/wellbeing.webp: Vlada Karpovich
  - news/family-crafts.webp: Karola G
  - news/polish-club.webp: Julia Khalimova
  - news/walking-100.webp: Kampus Production
  - news/health-checks.webp: Mehmet Balci
  - news/winter-mood.webp: Yunus Emre Şahinoğlu
  - news/coffee-story.webp: Sandi Photography
  - services/wellbeing.webp, services/learning.webp: RDNE Stock project
  - services/active.webp: Centre for Ageing Better
  - services/family.webp: Andy Barbour
  - services/health.webp: Anthony Shkraba
  - services/social.webp: silverkblack
