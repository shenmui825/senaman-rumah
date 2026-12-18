# Senaman Rumah

Mobile-first PWA for home workouts (dumbbell / no equipment), entirely in Malay.
No backend, no login: all user data stays on the device.

## Rules

- **Malay UI.** Every user-visible string, including `aria-label`, errors, manifest
  and voice tips, is Bahasa Melayu. Exercise names may stay in their common English
  form ("Backward Lunge"). Code, comments and commits are in English.
- **No third-party assets.** Nothing copied from other fitness apps: no images, video,
  models, icons, text or sounds. Open-source libraries and fonts are fine; check the
  licence first (MIT / ISC / Apache / OFL). The 3D man's body, hair, shoes and eyes are from MakeHuman
  (CC0 1.0); his clothes, skin colours and muscle areas are made by `scripts/human/build.mjs`.
- **Design source of truth:** `docs/design/*.png`, except for the list below.
- Mobile first at 390px wide. Touch targets >= 44px. Respect safe-area insets and
  `prefers-reduced-motion`.
- Must work offline after first load: no CDN or remote fonts.
- Work in phases. Commit after each and **stop for the user's review**.

## Deviations from the images

- No back arrow on Pilih Fokus or Pelan (tab roots). No spinner next to
  "Setiap sisi x 7". No "Minggu Ini" dropdown. No yellow dots.
- "Dipilih", not "Selected / Dipilih". "Hari ini", not "Hari ini / Semasa".
  Focus card subtitles are in Malay.
- The photo in 03 only shows the viewport frame and overlays. The figure is a realistic 3D man
  (`src/three/human.ts`), chosen by the user; the old primitive mannequin is the fallback if his files
  cannot be loaded.
- `docs/exercise-pictures/` holds the pictures Bicep Curl and Backward Lunge showed before the 3D man, and
  `docs/prompt-gemini.md` the prompts for more. To show one, put it in `public/img/exercise/` and set `media`.
  Tall phones crop the sides, so the subject must stay in the middle 60% of the width.
- Focus card photos in `public/img/focus/` were cropped from 01-pilih-fokus.png at the user's
  request. Replace a file there to change one; a missing one falls back to built-in artwork.
- "Tonton video" shows only when the exercise has a `videoUrl`.
- The exercise title has no "- Dumbbell" suffix; the line below it already says so.
- Added: the exercise list (`/latihan/senarai`, with a favourites filter), reached from Pilih Fokus.
  The player's info button opens the exercise detail.
- Added: a fourth tab, Tetapan (`/tetapan`): biodata, goals, level, rest and lead-in times, sounds, backup. Asked for by the user.
- Added: "Catat berat" bottom sheet, editable daily minutes goal (default 30),
  this week vs last week, favourite toggle on exercise detail.

## Stack

React, Vite, TypeScript (strict), Tailwind v4, react-router (hash routing, so deep links
work on GitHub Pages), Zustand with `persist` (localStorage), Three.js via
react-three-fiber, vite-plugin-pwa. Charts are custom SVG. GitHub Actions -> Pages.
The version (Tetapan footer, "Created by Poji") is the last commit's date and time, set in vite.config.ts, so it changes
with every push without a manual bump. The service worker waits: UpdateNotice shows "Versi baru tersedia" and reloads
only when the user taps Kemas kini (never mid-workout by itself).

## Layout

- `src/styles/index.css`: design tokens (`@theme`). Use token classes (`bg-card`,
  `text-muted`), never raw hex in components. `--spacing-x` tokens already generate `pb-x`,
  `h-x` etc., so do not reuse those names for custom utilities.
- `src/screens/`: one file per route. `src/components/`: shared UI.
- `src/data/exercises.json`: exercise content. Adding an exercise must need no code.
- `scripts/check-data.ts`: validates exercises.json in every build (`npm run check:data`).
- `src/lib/`: pure logic (plan generation, calories, dates).
- `src/store/`: persisted state; bump the `persist` version and migrate on shape changes.

## Domain rules

- Calories = MET x weight (kg) x hours.
- Plan: 30 days per level (1-3), a rest day after every 3 training days. Rotate all focus
  areas, with chosen ones on about 2 of every 3 training days. Days unlock in order.
  Overall progress = completed days / 30.
- Plans are generated on the fly from (level, equipment, focus); only those choices and the
  finished days are stored. Sessions in progress are stored in full, one slot per plan level
  plus `quick`.
- A session is a circuit: the exercise list repeated in rounds (sets), up to 4.
- The player is pure state in `src/lib/player.ts`, driven by `usePlayer`. Skipped sets do not
  count; a session with no finished set is not recorded and does not complete a plan day.
- Finished workouts go to `src/store/history.ts`; Progress is computed from them.
- Progress weeks run Sunday to Saturday, and are compared with the same days last week.
  Calories use the latest logged weight, or 70 kg until one is logged; a finished workout
  keeps the calories it was saved with.
- Exercise media is pluggable (`ExerciseMedia.tsx`; `src` is a path under `public/`): `type: "3d" | "image" | "video"`.
- 3D: `src/data/animations.json` holds keyframes per animation key (format and joint names in
  `src/three/pose.ts`). To animate an exercise, add an entry and set its `animation` key; no
  code needed. Both figures take the same poses and `figures.test.ts` checks both.
  The figure is kept on the floor automatically, or by what `anchor` plants: one foot, both feet, the
  toes or the shoulders (`src/three/placement.ts`). For hands and feet that must stay on the floor, give
  `hand.x/y/z` or `foot.x/y/z` instead of joint angles (`src/three/limbs.ts`). `dumbbells: 1` is one held in both hands,
  `"L"` / `"R"` one in that hand; `chair` adds a chair (`src/three/chair.ts`). `null` means it stands still. Without WebGL the player shows a 2D figure.
- One rep of animation lasts `SECONDS_PER_REP`, the same as the rep counter. The 0.5x speed
  slows the demonstration only, not the count.
- The muscle map is the drawing in 05-butiran.png, traced to SVG paths at the user's request:
  `src/data/body-map.json`, one path per muscle id. Colours come from `primary` / `secondary`.
- Biodata is in `src/store/profile.ts`, except weight, which is the latest entry in the weight log. BMI and resting
  calories show for adults only.
- Backup (`src/lib/backup.ts`, `src/store/backup.ts`) covers every store in `STORES`; add new stores there. A restored
  file must have the same kind of value in each field as the store starts with, so use '' or 0, not null, for "not set".
- Notes and favourites are in `src/store/personal.ts`, keyed by exercise id, so never rename an id.
- Three.js is imported only by `Viewer3D.tsx` (lazy) and `src/three/{human,mannequin,placement,limbs,chair}.ts`.
- Beeps (countdown, reps, start and end of sets) are made in `src/lib/sound.ts`; when they play is `cueBetween`
  in `player.ts`. They do not need a voice on the device, and share the on/off button with the voice tips.
- Voice tips use Web Speech and can be switched off. The user wants a Malay man: `chooseVoice` in `src/lib/speech.ts` takes
  Osman (Edge, needs internet) or Rizwan (Windows), else any Malay voice, else Indonesian, else the browser default.
  The user uses Chrome and wants a real man's voice, not a lowered one; lowering (`tone` in settings) is optional and off.
  Mesolitica's Malay voice models state no licence, so they cannot be used for bundled recordings.
- The coach's main voice is Shahrul, recorded on the ElevenLabs website (free plan: credit ElevenLabs in Tetapan,
  non-commercial), made the same way as the user's treadmill app. `node scripts/voice-lines.mjs` writes
  docs/suara/bahagian-N.txt (lines with pause tags) and lines.json; each part is generated as one MP3 into
  public/suara/shahrul-N.mp3; `scripts/voice/align.py` (needs numpy and the decoded audio) finds each line's time;
  the result is src/data/voice-shahrul.json. `src/lib/recorded.ts` joins clips and `src/lib/coach.ts` falls back to
  Web Speech for anything without a clip. A new exercise, tip or amount needs new recordings: recorded.test.ts fails
  until every line has a clip. Never put an ElevenLabs API key in the repo or app.

## Commands

`npm test` (Vitest, logic in `src/lib`), `npm run dev`, `npm run build` (type-checks first), `npm run preview`.
`.github/workflows/deploy.yml` tests, builds and deploys every push to `main`.
The PNG icons in `public/` are rendered from `icon.svg`; redo them if it changes (the maskable
and Apple ones without rounded corners).
The in-app preview browser cannot register service workers and is silent; test offline use and sound in Chrome or Edge.
The base path comes from `GITHUB_REPOSITORY` in CI and is `/` locally.
