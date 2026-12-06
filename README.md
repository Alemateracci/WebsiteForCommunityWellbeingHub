# Community Wellbeing Hub

A fully functional, accessible Community Wellbeing Hub website with service directory, events and booking, built with a user-centred design process for the 505IT HCI module.

## About

The Community Wellbeing Hub website gives local residents one place to find wellbeing services and community events, book a place, contact the Hub and find urgent help. It is designed for people of all ages and levels of digital confidence, is available in English, Polish and Ukrainian, and aims to meet WCAG 2.2 AA.

**Status:** the front end is in development. The services and events come from `frontend/assets/js/mock-data.js`, which stays in the front end. The back end (Node.js, Express, SQLite) will only store the bookings, send the confirmation emails and handle the cancellation links. It is not connected yet, so bookings are only simulated in the browser.

## How the website is structured

```
index.html                 entry point – opens the home page in the browser language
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
   The file holds the port, the Hub email address and the mail account that sends the emails. It is not in the repository, so private logins are never pushed. The mail settings can stay empty: the website still works and the emails are printed in the terminal instead of being sent.
5. **Start the server:**
   ```bash
   npm start
   ```
   The terminal shows `Community Wellbeing Hub is running at http://localhost:3000`.
6. **Open the website** at http://localhost:3000. It opens the home page in the browser language. http://localhost:3000/api/health shows whether the API is running.
7. **Stop the server** with `Ctrl+C` in the terminal.

### If something does not work

- `command not found: node` or `npm`: Node.js is not installed, or the terminal was open during the installation. Install Node.js and open a new terminal.
- `EADDRINUSE` (port already in use): another program uses port 3000. Change `PORT` in `backend/.env` (for example to `3001`) and open that address instead.
- `Cannot find module 'express'`: step 3 was skipped or run in the wrong folder. Run `npm install` inside `backend/`.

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
