# Rep20 — Offline strength tracker

Rep20 is a mobile-first Progressive Web App built entirely with local HTML, CSS and JavaScript. It uses no external libraries, fonts, analytics, APIs or accounts. All training records remain in your browser/app's local storage. The service worker caches the app itself for offline use after the initial online visit.

## Install free with GitHub Pages

1. Extract `Rep20_PWA.zip`. You will see `index.html`, `manifest.json`, `sw.js`, `app.js`, `core.js`, `styles.css`, an `icons` folder and this guide.
2. Sign in to GitHub (a free GitHub account is needed for hosting, not to use Rep20). Create a new **public** repository named `rep20`.
3. In the repository, choose **Add file → Upload files**. Drag the extracted files and the entire `icons` folder into the upload area, keeping the folder structure. The app files must be in the repository root, not inside a second folder. Commit the files to `main`. The README and `tests` directory are optional for hosting.
4. Go to repository **Settings → Pages**. Choose **Deploy from a branch**, then select `main` and `/ (root)`, and save. Wait until the site is published. Open the HTTPS address shown in Pages (normally your GitHub username followed by `.github.io/rep20/`).
5. Open that address on your phone while you have internet. Allow the app to finish installing its service worker. The header will say **Offline ready** once this is done. Do not upload your personal JSON backup to the public repository.

### iPhone (Safari)

1. Open your published HTTPS URL in Safari, not a private browsing tab.
2. Tap Share (or the page-menu button followed by Share).
3. Scroll to **Add to Home Screen**. Enable **Open as Web App** if offered, then tap Add.
4. Open Rep20 from its icon while still online and wait for Offline ready. Data saved in Safari may be separate from the installed web app on some iOS versions: use Export/Import if you need to transfer it.

### Android (Chrome)

1. Open your site in Chrome.
2. Tap the three-dot menu, then **Install app**, **Install and create shortcut**, or **Add to Home screen** (wording varies). Choose Install when available.
3. Open Rep20 from the new icon while online and wait for Offline ready.

### Verify offline after installation

1. Close Rep20; turn on Airplane Mode and make sure Wi-Fi is off.
2. Reopen Rep20 from its icon. The home screen should load, and the header should show Offline mode.
3. Start a session, wait three minutes, enter a weight and reps, and check a set. Log both exercises of the round to start the 45-second rest timer. Close and reopen the app; the draft and elapsed time should be retained. End the practice session if you do not intend to complete it. A session with logged sets is retained as partial, so use real training data when possible.
4. On Backup, export your data and keep the JSON file in Files/Downloads or another safe location. Import replaces the current records only after you confirm. Clearing site data or uninstalling may remove records. Back up regularly.

## Workout design

- Rotate A → B → C on complete workouts only. Aim for four days per week, e.g. Monday, Tuesday, Thursday and Saturday; adapt based on recovery. No equipment beyond a bench, barbell, plates and dumbbells is required.
- Each session starts with a 3-minute warm-up: one minute of easy marching and shoulder circles; one minute of bodyweight squats and hinges; one minute of easy practice reps for the first pair.
- Then do three supersets, two rounds per pair: one set of the first exercise, one set of the second, then rest 45 seconds. Allow around 5–6 minutes per pair, including transitions, and stop at 20 minutes. No rest is prompted after the final set because the workout is complete.
- Enter kilograms per dumbbell for paired dumbbells, total bar plus plates for barbell, and total single-dumbbell weight for one dumbbell. Reps on unilateral exercises are per side. Bodyweight exercises have weight fixed at zero. Use a light starting load, leave 2–3 reps in reserve, and avoid grinding. Do not rush, especially in the final minutes. A stable bench and safe lifting area are essential.
- Reaching the upper rep target on both sets at the same load suggests a small increase the next time the exercise appears. You decide the weight; the app never increases it automatically.
- A 20-minute wall-clock limit keeps the session on schedule even with the screen off. If time expires, logged sets are saved as a partial session unless all 12 are complete. If the app was suspended, the expired session is finalized when reopened. A partial session does not advance the rotation or streak. Timer audio/vibration is best-effort and may be suppressed in the background, on silent mode, or by phone power settings. The on-screen countdown remains authoritative.
- Each complete workout increments the streak. Example: Monday and Thursday workouts remain in the same streak (Tuesday and Wednesday are two full intervening days). If the next workout is Friday instead, three full days have elapsed and the streak resets. A streak counts workouts, not consecutive calendar days. Best streak is derived from completed history.

## Files

- `index.html` — app entry point and shell
- `styles.css` — responsive dark interface
- `core.js` — workout definitions, streaks, progression, time and backup rules
- `app.js` — screens, timers, local storage and import/export
- `manifest.json` — install configuration
- `sw.js` — offline caching service worker
- `icons/` — 192px, 512px, maskable 512px and Apple 180px PNG icons
- `tests/` — automated tests; not needed by the hosted app

## Automated verification

Run `node --test tests/*.test.cjs` from the extracted app folder using Node.js. All eight tests passed in the development environment: streak/reset boundaries, rotation, weekly count, elapsed timers, 20-minute cap, weight progression, backup validation, app event flow, draft restoration, partial save, and service-worker offline asset retrieval. The offline and app integration tests use simulated browser APIs and real source files. A real browser/physical phone install was not verified because the local Chromium executable was unavailable and the separate test browser could not reach the local server. Use the airplane-mode check above after hosting.

For local testing, serving this folder via `python -m http.server 8000` and opening `http://localhost:8000/` on the same computer also permits service-worker use. Opening `index.html` as a file does not install an offline PWA. HTTPS is required for a phone-accessible hosted install.
