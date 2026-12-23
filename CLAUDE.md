# 旅の栞 2027 (Hita · Kyoto · Fukuoka)

Single-page website for a three-person trip, hosted on GitHub Pages. **The GitHub repo itself is the shared database**: photos, votes and expenses are files in the repo, with the data encoded in the file paths. **Code is on `main` (published by GitHub Pages); data (`photos/`, `votes/`, `expenses/`, `deco/`) is on the separate `data` branch.** Never merge the two, and never delete or force-push `data`. For domain knowledge, data formats and known limitations see [KNOWLEDGE.md](KNOWLEDGE.md). For every feature and what each function does see [FUNCTIONS.md](FUNCTIONS.md); check it for an existing helper before writing a new function.

## Language
- **Talk to the user in Chinese (Simplified).**
- **Write code (identifiers, new comments) and knowledge files (`CLAUDE.md`, `KNOWLEDGE.md`, `FUNCTIONS.md`) in English.** Many existing code comments are still Chinese.
- **Text shown on the website stays in Simplified Chinese** (see the ground rules).

## Ground rules
- For pure refactors (restructuring, optimising), visuals, text and interactions must stay the same. Otherwise change UI and features as the user asks.
- **There is no build step**: no npm, bundler or TypeScript. The browser loads the source files directly. The user uploads files through "Add files via upload" on the GitHub website.
- All page text is written in **Simplified Chinese**; Traditional Chinese is converted at runtime using the table in [js/data/tc.js](js/data/tc.js). After adding or changing Chinese text, check that it displays correctly in Traditional mode; if not, add characters or phrases to tc.js (`p` holds phrases, matched first).
- Never write the GitHub token into any file; it lives only in localStorage on the user's phone (`gh-token`).
- Do not commit / push until the user asks.

## Structure
```
index.html        <head> + stylesheets + <template id="shell"> (page shell) + ordered <script>s
css/*.css         13 stylesheets, loaded in index.html order; later ones override earlier ones (many are layered patches), do not reorder
js/data/tc.js     Simplified → Traditional table
js/data/trip.js   DAYS itinerary (the only file to edit for itinerary changes), SPOTS
js/data/icons.js  SVG icon strings (ICN, KICN/FKI/KYI theme stickers, CATI expense categories)
js/core.js        el/lnk, localStorage wrappers, base64, dates, money, msg/saving
js/i18n.js        Simplified/Traditional switching (tcv, convNode, applyLang, convIfTC)
js/themes.js      theme copy TH, MMC, SPUNIT, themeOf/spotById/TT/dayOf
js/github.js      GitHub reads/writes (ghFetch queue + retry, ghPut/ghDel), tree parsing, REMOTE/VOTES/EXPS/MEMS/PAIDS, S(id)
js/maps.js        Google Maps / Waze links, distance and time estimates
js/votes.js       votes
js/itinerary.js   day sections, spot cards, legs, renderDays, paintCount
js/photos.js      uploads, photo viewer openLB, all photos openGallery
js/split.js       expense splitting (calculation, writes, dialogs, renderSplit)
js/memoir.js      memoir book and page flipping
js/share.js       IG share images (canvas)
js/ui.js          build(), spy (theme switching on scroll), entrance animations, hero, decorations, photo admin, name registration
js/main.js        startup order (the only place that acts at load time, apart from fx.js)
js/fx.js          purely visual motion effects
sw.js             offline cache (network first, then cache; only successful responses; photos in a separate cache)
```

### JS conventions
- Everything is a **plain `<script>` (not an ES module)**; top-level `var`/`function` are site-wide globals. Do not convert to modules: load timing would change, and rendering with it.
- Apart from `main.js` and `fx.js`, files **only define things and do not act** at load time, so files can call each other. New files must be added to the script order in `index.html` and the list in `sw.js`.
- Do not clash with built-in `window` properties (`top`, `name`, `status`, `open`, `close`, `print`, `find`, `stop`, `CSS`, etc.), and do not declare the same top-level name in two files.
- Keep the existing ES5 style (`var`, `function`, string concatenation).
- When the view needs to change, call `build()` (redraws itinerary and expenses, and updates scroll state and animations), not just `renderDays()`.
- For new dialogs, call `convIfTC(node)` after `appendChild`.
- Always write to GitHub through `ghPut` / `ghDel` (queued, automatic retry on 409/422/5xx), then `loadRemote(true).then(build)`.

### When adding or renaming files
1. Update the `<link>` / `<script>` in `index.html` (order matters).
2. Update the `CSS` / `JS` lists in `sw.js` and bump the version in `const C='hita-vNNN'`.
3. Update the upload instructions in `README.txt` (if what must be uploaded changed).
4. When adding, renaming or deleting functions, update `FUNCTIONS.md`.

## Local testing
Must be opened through an http server (service worker and fetch do not work under `file://`):
```
npx http-server -p 8080 -c-1
```
Without a token the site is read-only; reading the GitHub tree needs no token but is limited to 60 requests per hour per IP. After a change, check:
- The four themes: days 1–3 (Attack on Titan), day 5 (K-ON!), days 6–9 (Kyoto), days 10–11 (Fukuoka); the status bar and theme switch while scrolling
- Traditional mode (「繁」 at the top right)
- Phone width (≤560px) and desktop width (the memoir is a two-page spread at ≥1000px)
- The system "reduce motion" setting
- The state with a token (upload, delete, vote and expense buttons only appear then)

Note: a local copy reads the real live data; once a token is pasted in locally, uploads, votes and expenses really are written to the live repo.

### Automated comparison tests (tests/)
Uses Playwright and a fake GitHub backend (never touches the live repo) to drive 100+ screen states, comparing the version in git with the current folder: DOM, computed styles, screenshots, share image contents, and write requests sent to GitHub.
```
cd tests
npm install          # first time; if a browser is missing, also run npx playwright install chromium
npm test             # compare with HEAD; about 10 min when identical, up to about 20 min when differences trigger re-runs
npm test -- <commit> # compare with a given version
npm test -- --skip-base   # reuse the last baseline, re-run only the current version
npm run shots        # run only the current version; screenshots in tests/.out/current/shots/
```
Results are in `tests/.out/report.html`, with differing screens shown side by side.
- **Pure refactor**: should report 「完全一致」 (identical).
- **UI change**: differences are expected; check the report to confirm only the intended places changed.
- Animation and image-load timing can make individual screens differ occasionally, so on differences `compare.js` automatically re-runs both the current and baseline versions and reports only those that differ every time. Write requests, share images and JS errors have no timing noise: a difference there is real.
- `run.js` stops itself after 15 minutes and prints the last completed step (it once hung for an hour, cause unknown).
- If you change a flow (class names, button positions), the selectors in `tests/run.js` may need updating too; add steps to run.js for new features.
- `tests/` is for local use only and does not need uploading to GitHub.
