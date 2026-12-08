# IRON TRACK — Workout Tracker

A professional gym workout planner and tracker built with React + Vite. Dark, athletic, red/black theme.
Created by **Ahmed Yasser**.

## Features
- Weekly workout program starting with 7 days, unlimited "+ Add Day"
- Rename/delete/edit days, add unlimited exercises per day
- Exercises are numbered inside each day; the numbers follow the list, so they renumber when one is deleted
- A new exercise starts with an empty name field and the cursor already in it
- Per-exercise sets with weight (KG, decimals supported), reps, and notes
- Tick an exercise from the checkbox at the right of its title row
- A day's status (Not Started / In Progress / Completed) is worked out from how many of its exercises are ticked, so there is no status to set by hand
- Auto-save to LocalStorage — no save button, "Changes saved automatically" badge
- Dashboard with live stats: total days, exercises, sets, completion %
- Progress bar for the active day
- Global exercise search + filter (all / pending / completed)
- Export your program as JSON; import checks the file first, repairs incomplete records (missing names, sets or ids) instead of failing, and tells you what it repaired
- Reset-to-default with confirmation modal (never deletes accidentally)
- Toast notifications, confirmation dialogs before every delete
- Error recovery screen: if a saved record can't be displayed, you get Try again / Reload / Start over instead of a blank page
- Installable PWA with offline support (manifest + service worker)
- Fully responsive: sidebar on desktop, bottom nav on mobile
- No accounts and no sync yet: everything stays in this browser

## Run locally
```bash
npm install
npm run dev
```

## Build for production
```bash
npm run build
npm run preview
```

## Deploy to Vercel
1. Push this project to a GitHub repo (or use GitHub Desktop, as you already do).
2. Go to vercel.com → New Project → import the repo.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Deploy — no backend or server config needed.

## Install as a PWA
Open the deployed URL on your phone → browser menu → "Add to Home Screen" / "Install app".

## Customize
- **Colors/theme**: edit the CSS variables at the top of `src/index.css` (`--bg`, `--red`, `--blue`, etc).
- **Default days**: edit `defaultDays()` in `src/utils/helpers.js`.
- **App name/branding**: `index.html` `<title>`, `public/manifest.json`, and `src/components/Sidebar.jsx`.
- **Icons**: replace the PNGs in `public/icons/` (keep the same filenames/sizes).

## Data storage
All data lives in the browser's LocalStorage under the key `iron-track:days`. There is no account and no sync, and nothing is sent to a server, so export regularly if you switch browsers or devices.

---
© 2026 Ahmed Yasser — All Rights Reserved.
