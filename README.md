# Community Wellbeing Hub

A fully functional, accessible Community Wellbeing Hub website with service directory, events and booking, built with a user-centred design process for the 505IT HCI module.

## About

The Community Wellbeing Hub website gives local residents one place to find wellbeing services and community events, book a place, contact the Hub and find urgent help. It is designed for people of all ages and levels of digital confidence, is available in English, Polish and Ukrainian, and aims to meet WCAG 2.2 AA.

**Status:** the front end is in development. The back end (Node.js, Express, SQLite) is not connected yet, so content comes from sample data in `backend/mock-data.js` and bookings are only simulated in the browser. Everything temporary is kept in `backend/`, so it can be replaced without changing the front end folder.

## How the website is structured

```
index.html                 entry point – opens the home page in the browser language
frontend/
├── favicon.ico, favicon.svg, apple-touch-icon.png   site icon (Hub logo) for browser tabs and search results
├── assets/                shared files used by every page
│   ├── css/               global.css, layout.css, fonts.css + one CSS file per page (document.css for text pages)
│   ├── js/                layout.js, format.js (dates) + one script per page (if needed)
│   ├── fonts/             lora/ and nunito/ (self-hosted)
│   └── images/            logo.svg, icons/ (Font Awesome SVG files), home/ (hero photo), about/ (About page photos), news/ (News photos), services/ (service photos)
├── en/                    English pages
│   ├── index.html         home page
│   ├── error.html         error page
│   └── services/index.html, events/index.html, …   one folder per page
├── pl/                    Polish pages (same structure)
└── uk/                    Ukrainian pages (same structure)
backend/                   back end (Node.js, Express, SQLite) – for now only temporary files
└── mock-data.js           sample services and events used until the back end is built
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
