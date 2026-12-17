# PACE — Android installable workout app (PWA)

PACE 5.3 includes 11 workout templates, five training methods and an offline illustrated form guide.

## Using the guide

- Select **Form guide** in My workout to review the plan before starting. Use the numbered buttons for individual positions and the arrows to change exercises.
- During training, tap the current illustration or an upcoming exercise for a closer look. The clock continues unless you pause it. The guide closes at the next step.
- Recovery brings the upcoming exercise into focus. The blue ring shows the time left to rest.
- Custom exercise names without a matching guide keep their targets and timing. Add new aliases and illustrations in `movements.js`.
- Run `node --test tests/movements.test.cjs` from the repository root to check guide coverage.

## Deploy (one time)

**Azure Static Web Apps** (good fit if you already use Azure):

1. Create a GitHub repository or choose one intended for PACE.
2. Deploy the current root files together, including `index.html`, `movements.js`, `studio.css`, `manifest.webmanifest`, `sw.js` and the three PNG icons. The archived 4.1 ZIP is an older release.
3. Create an Azure Static Web App, linked to that GitHub repository and its `main` branch.
4. Set the source/app location to `/` and the output location to blank. This is a static HTML site; no build step is required.
5. Azure gives you an HTTPS address. Visit it in Chrome on Android.
6. Open Chrome's **⋮** menu → **Install app** (or **Add to Home screen**, depending on the browser and installation criteria). Confirm. Then launch PACE from the phone's launcher.

**Alternative**: Cloudflare Pages, GitHub Pages, or any HTTPS static host. Host at root or a consistent subpath. Do not open `index.html` as a downloaded file: an installable service worker requires HTTPS (localhost is for development).

## Updates (no new phone HTML downloads)

Make changes in the repository, then deploy the updated files to the **same HTTPS address**. Increment `CACHE_NAME` in `sw.js` with each release. The installed app detects a waiting service worker and offers **Update now** when it discovers a new version. On future launches it checks for updates. User plans remain in origin-specific browser storage.

## Workouts and data safety

- Data is saved locally **per browser/origin**, not synced to ChatGPT, Azure, or other devices.
- If you previously used the standalone `pace_interval_studio_v4.html`, its storage will **not automatically move** to this installed PWA. In that old file use **Export plan**, then in the installed app use **Import plan** for the active workout.
- The original v4 file exports only the active plan. Saved custom routines and completed calendar checkmarks do **not** move automatically; recreate those or separately export any individual routine by loading then exporting it.
- The PWA includes **Backup all data** / **Restore backup** for the active workout, saved library, and two-week checkmarks. Make a backup before changing phones, reinstalling, or clearing browser data.
- Installed PWAs may be eligible for automatic storage cleanup by the OS/browser. They are not cloud sync.
- For accurate beeps/vibration and screen wake-lock, keep the app visible and the screen on while training. Android background execution and lock-screen timing may be constrained.

## AI editing

This version still has ChatGPT copy/paste workout JSON. **Installing a PWA does not create an AI backend.** For natural-language edits to work entirely inside PACE, a future release needs an authenticated server-side API to a model; never put private API keys in browser JavaScript.

## Local test

Run `python -m http.server 8080` at the repository root, then open `http://localhost:8080` **on the same computer**; `localhost` refers to the current device. Testing installation on a phone should be done on the public HTTPS deployment.
