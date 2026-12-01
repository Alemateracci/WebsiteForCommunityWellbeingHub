# Community Wellbeing Hub

A fully functional, accessible Community Wellbeing Hub website with service directory, events and booking, built with a user-centred design process for the 505IT HCI module.

## About

The Community Wellbeing Hub website gives local residents one place to find wellbeing services and community events, book a place, contact the Hub and find urgent help. It is designed for people of all ages and levels of digital confidence, is available in English, Polish and Ukrainian, and aims to meet WCAG 2.2 AA.

**Status:** the front end is in development. The back end (Node.js, Express, SQLite) is not connected yet, so content comes from sample data and bookings are only simulated in the browser.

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