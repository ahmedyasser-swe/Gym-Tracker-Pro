# IRON TRACK — Workout Tracker

A gym workout planner and set tracker that installs like an app. You build a weekly plan or start from a ready-made split, log every set as you train it, and your program is saved to your account so it follows you to any device.

Built by **Ahmed Yasser**.

**Live app:** https://gym-tracker-pro-eight.vercel.app

## What it does

**Accounts.** Sign up with an email and password. Your program lives in your account, not in the browser, so it opens on any phone or laptop you sign in on. If the project requires email confirmation, the app tells you to check your inbox before signing in.

**Your own plan.** A week of days, each with its own exercises. Add, rename or delete days and exercises, add sets, type a weight in kilograms and a rep count. Tick an exercise when it is done; the day's status (Not Started / In Progress / Completed) is worked out from what is ticked, so there is no status to set by hand.

**Rest days.** Any day can be marked as a rest day. It shows recovery guidance instead of a workout, and it does not count against your completion.

**Ready-made splits.** Six programs, each with the whole week already written: Full Body Starter, Push Pull Legs, Upper / Lower, Anterior / Posterior, Arnold Split and Body Part Split, sorted by level. Each one shows its week, what it splits and who it suits, plus how to progress, when to deload, how to warm up and how to set the safeties. Starting a split replaces your plan, so the app asks first and says what it will delete.

**Exercise library.** 39 movements with the muscles they train, the equipment, step-by-step instructions and a cue, plus an animation of the movement. Search across your whole program and filter by pending or completed.

**Two languages.** English and Arabic, with the Arabic layout running right to left. Switching the language never changes the program you wrote.

**Dashboard.** Days, exercises, sets and completion for the week, plus the day you are on.

**Your data.** Export the whole program as JSON, import a backup (it is checked and repaired rather than rejected if a record is incomplete), or reset back to an empty week. Every destructive action asks first.

**Installable and offline-tolerant.** It installs to the home screen with its own icon, keeps the app shell cached, and if the account cannot be reached it shows the copy of your program saved on the device and says so. Changes made offline are retried on your next change.

**Animations on the device.** Every movement in the library has an animated WebP. The first time you open one it is saved to the device, so it plays again with no connection. Settings has a **Download all animations** button that fetches all 42 files (5.7 MB) with a progress bar, shows how much is on the device, and clears it again in one tap. They live in their own cache bucket, separate from the app shell, so a deploy never throws away what you downloaded.

## Stack

- React 18 and Vite 5, no UI framework: hand-written CSS in `src/index.css`
- Bootstrap Icons for the icon font, and Bebas Neue, Inter and Cairo loaded from Google Fonts
- Supabase for Postgres and authentication, through `@supabase/supabase-js`
- Deployed on Vercel

Data is stored as `days` → `exercises` → `sets`, one row per user in Postgres. The client reads and writes them as three flat single-table queries and stitches them together in `src/lib/workoutRepo.js`, so a PostgREST schema cache problem cannot break every load at once.

## Run it locally

Node 18 or newer.

```bash
npm install
npm run dev
```

```bash
npm run build     # production build into dist/
npm run preview   # serve that build
```

No environment setup is needed: the Supabase project URL and the publishable key are committed in `src/lib/supabase.js`, both of them public by design (the publishable key is the one every browser needs). To point the app at a different Supabase project, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (see `.env.example`); they win over the committed defaults. Never put a service role key or any secret in this front end.

## Deploy

Vercel, connected to this repository. Framework preset **Vite**, build command `npm run build`, output directory `dist`. Pushing to `main` deploys.

Two things to keep in mind when changing the app:

- **Bump the service worker.** `CACHE_NAME` in `public/sw.js` has to change on every deploy, or phones that already installed the app keep serving the old cached build. The animation bucket (`iron-track-media-v1`) is deliberately kept across deploys: only the shell cache is replaced.
- **Icons** live in `public/icons/` and are listed in `public/manifest.json`. The maskable icon keeps its content inside the safe circle so a launcher that crops to a circle does not cut it.

## Where things live

- Colours, type and every style: the CSS variables at the top of `src/index.css`, then the rules below them
- The empty seven-day week a new account starts with: `defaultDays()` in `src/utils/helpers.js`
- Every word the app says, English and Arabic: `src/i18n/en.js` and `src/i18n/ar.js`
- The ready-made splits and the exercise library: `src/data/programs.js`
- Cached animations and the download-all control: `src/lib/animationCache.js`, with the cache-first rule for the dataset host in `public/sw.js`
- Icons and the install manifest: `public/icons/` and `public/manifest.json`

## Credits

Exercise animations and steps come from the [Open Exercises Dataset](https://github.com/laurentwu/open-exercises-dataset) by Laurent Wu, used under the [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) licence. The app points at the dataset's own files rather than copying them into this repo, and the credit line in Settings has to stay visible: attribution is the condition of the licence.

## Licence

© 2026 Ahmed Yasser. All rights reserved.
