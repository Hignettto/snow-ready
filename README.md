# Snow Ready

A phone-first workout app for a 45-day snowboard prep camp (10 Dec 2026 to 23 Jan 2027,
departing 24 Jan). Guided rotating kettlebell circuits, mobility sessions, timers,
progress tracking. It installs to the iPhone home screen, works offline, and keeps
all data on the phone (export a backup from Settings).

## Using it

Open the GitHub Pages link on your iPhone in Safari, tap **Share → Add to Home Screen**,
then always open it from the home-screen icon (Safari tabs and the home-screen app keep
separate data).

## Working on it (optional, on a computer)

Needs [Node.js](https://nodejs.org) 22 or newer.

```
npm install      # once
npm run dev      # runs the app at http://localhost:5173
npm test         # runs the automated tests
npm run build    # production version in dist/
```

## How the code is organised

- `src/engine/` – the plan and workout rules as plain functions, with tests (`*.test.ts`):
  dates, programme (phases, weekly pattern, swaps), prescription (exercises per phase and
  readiness), queue (the step list), timer, session (workout in progress), stats.
- `src/data/` – on-phone database (Dexie/IndexedDB) and backup import/export.
- `src/screens/` – the screens (React).

Every push to `main` runs the tests and publishes to GitHub Pages.
