# Project knowledge

Background, data formats and pitfalls to know before changing code. For code structure see [CLAUDE.md](CLAUDE.md); for features and functions see [FUNCTIONS.md](FUNCTIONS.md).

## The trip
- Autumn 2027 (expected November), three people, 11 days, in and out of Fukuoka. **Exact dates wait until flights are booked**, so the itinerary uses "day N", not dates. Once dates are fixed, re-check: 「所以放在周五」 on the Oyama community centre, 「周六没上课」 on Hita Rinko high school, and the car rental hours (the itinerary says 8:00–18:00, the supplies table says free shuttle 9:00–18:00).
- Days 1–3 Hita (Attack on Titan locations, the author's hometown), with a rental car on days 2–3; day 4 travel to Kyoto; day 5 K-ON! locations; days 6–9 Kyoto (days 7–9 still to be planned); day 10 back to Fukuoka; day 11 Ainoshima (cat island), then fly home.
- The travellers come from Malaysia: amounts convert to ringgit (RM), the international driving permit comes from JPJ, and they drive on the left.
- Date constraints (closing days) are in the page's 「行军路线」 notice and in each spot's note/ginfo:
  - Day 2 cannot be a Wednesday or weekend (main museum, Soufuren and CLOVER close Wednesdays; Oyama community centre closes weekends)
  - Day 3 cannot be a Monday (たかむら, SLOWcafe, Link)
  - Day 5 cannot be a Monday (豊郷小学校); JEUGIA closes Thursdays, レトロビーバー closes Wednesdays
- Kyoto Animation is exterior photos only; do not visit the former Studio 1 site in Fushimi (stated on the page).
- Opening hours, ratings etc. were copied from Google Maps and the official site (shingeki-hita.com) at planning time; re-check before departure.

## Themes
| theme | Days | Style | Wording (TH) |
|---|---|---|---|
| `''` | 1–4 | Attack on Titan: walls, Survey Corps | 档案, 已调查, 信号弹 |
| `kon` | 5 | K-ON!: notebook, pastels | 部活笔记, 音符评价 |
| `kyo` | 6–9 | Kyoto: washi paper, vermilion, maple leaves | 旅帖, 参拜, 红叶评价 |
| `fuk` | 10–11 | Fukuoka: pastel illustration | No., 笑脸评价 |

The expenses / supplies / photo admin sections have a separate Japanese style (ledger, tatami, shoji). Scrolling to them switches classes on `body` (`kon-on`, `split-on`…), and the status bar and name registration form change style too.

## Data formats on GitHub
Repo: `fujason609-cmyk/hita-2027`, branch **`data`** (`GH.branch`). It shares no history with `main`; Pages publishes only `main`, so data writes no longer trigger deployments. `main` keeps a copy of `deco/breach.png` as the fallback for when the tree cannot be read. To look at the data locally: `git fetch origin data && git ls-tree -r --name-only origin/data`. All data is **encoded in the path** (file contents are placeholders, except photos), so a single git tree request returns everything.

| Path | Contents |
|---|---|
| `photos/<spot id>/shots/<UTC time>-<i><4 random chars>[__<base64url name>].jpg` | Check-in photo. The time gives the displayed check-in date; the name is the uploader |
| `photos/<spot id>/refs/...` | Destination reference photo (same format) |
| `votes/<spot id>/<device id>__<base64url name>__<L\|D>[.<rev>].txt` | Vote; content is `L` or `D`. At most 3 per spot; pressing the same one again on the same device cancels it |
| `expenses/<UTC time>-<4 random chars>[.<rev>]__<base64url JSON>.e` | One expense `{a,c,p,w,n,dy,by}`: amount (integer yen), category, who paid, who shares, note, day number, who recorded it |
| `expenses/_members_<UTC time>__<base64url JSON>.m` | Expense members; the latest one wins; updates write the new file, then delete the old. JSON is a member array, or after a rename `{l:[members], r:{oldName:newName}}`; old names in expenses and paid marks are mapped to new ones on read (`alias()`), so a rename never rewrites old expenses |
| `expenses/_paid_<day number>__<base64url {f,t,v,by}>.p` | "Paid" mark: who transferred to whom, and how much. If the amount no longer matches the current calculation, 「金额变了，重新确认」 is shown |
| `deco/<name>.<png\|webp\|jpg>` | Optional decorations (breach, wall-left, wall-right, footer) |

- `<UTC time>` looks like `20271115T030000Z` (`stamp()`).
- The spot id is the photo folder name. **Do not change an `id` in `DAYS` once the itinerary is live**, or old photos will no longer match.
- **Replacing data = write the new file first, then delete the old one**, so a dropped connection never loses data. An edited expense keeps its id and gets a `.<rev>` (base36 time, always higher than the previous one); a changed vote gets one too. If the old file could not be deleted, the parsers show only the newest revision and list leftovers in `.old`; the next edit or delete removes them. Deletes remove leftovers first and the current file last, so an old version never comes back. For paid marks, `paidMark()` prefers the mark matching the current amount.
- **File names are limited to 255 characters.** Data is base64, about 4 characters per Chinese character; Chinese names plus a 20-character Chinese note can exceed it. `nameFits()` checks before writing; if too long, the user is asked to shorten it and the old file is not deleted.
- Decorations: once the tree is read, only `deco/` files that exist in it are loaded; the various extensions are tried one by one only if the tree has not arrived within 3 seconds.
- Photo URLs use `raw.githubusercontent.com` (GitHub caches for about 5 minutes).

## Calculation rules
- **Distances and times are estimates**: straight-line distance × detour factor ÷ speed (`est()`). South of latitude 33.29 counts as Oyama mountain road (factor 1.55, 32 km/h). Legs with `offMin` use the official time and show the `official` text.
- **Expense splitting** (`settleList`): each expense is split evenly among those sharing it. If the payer is one of them, the rounding remainder goes to the payer; otherwise the first few people each pay 1 yen more. Debts and credits are then matched largest first to keep the number of transfers low. Settled per day, with a whole-trip total as well.
- **Progress**: a spot with at least one check-in photo counts as done; `kind:'util'` transport stops do not count.

## Known limitations and pitfalls
- **Voting, recording expenses and marking paid all need the token** (as photo uploads do). The token is shared privately with the companions who need it, and each pastes it on their own phone.
- Votes are tied to the device (`aot-dev`); after changing phones or clearing Safari data the original vote can no longer be changed.
- The repo is public: anyone with the URL can see photos, expense amounts and names.
- **Unauthenticated GitHub API is limited to 60 requests per hour per IP** (5000 on phones with a token). The tree is cached for 3 minutes (`TREE_TTL`) and checked every 3 minutes, redrawing only when it changed. Shared hotel Wi-Fi may be blocked; the page then suggests mobile data.
- Every write is a commit on `data` (hence the many commits); writes are queued and run one at a time.
- Photos are shrunk to a 1280px long edge at JPEG quality 0.72 before upload; at most 8 at a time; the user is told when photos were left out, unreadable, or only partly uploaded.
- `localStorage` keys: `aot-name`, `aot-lang`, `aot-dev`, `aot-rate`, `aot-spday`, `gh-token`, `gh-tree`. Clearing Safari website data on iPhone wipes them all (including token and name).
- Traditional conversion only covers text nodes and the `placeholder / aria-label / title / data-t / alt` attributes; text in canvas share images is converted with `T()` when drawn.
- The leg time for clover on day 2 is special-cased (`s.id==='clover'`): it starts from the rental shop and uses the official "16 minutes by car from Hita station".
- **A member who appears in any expense cannot be removed, only renamed** (`hasExps()` in `memberEditor`). `settleList` ignores non-members, so removing one would drop what they paid and shift their share to the others.
- If the tree cannot be read and nothing is cached (`noData()`), `dataNotice()` shows a message, and the expense section shows neither "no members" nor the set-members button: saving members then would replace the real list.
- The service worker stores only HTTP 200 responses. Photos go into their own cache (`hita-photos-v1`, newest 500), which survives bumping `hita-vNNN`. Cross-origin requests are re-sent with CORS so error responses can be told apart. Offline, an uncached image simply fails; only page navigations fall back to `index.html`.
- The October 2026 test check-in photos and expenses were removed in 2026-12. **64 destination photos (`refs`) uploaded in the same period under testing123 / Jason123 / Jason were kept**; they do not count as progress. The members file (Jason, Teddy, Max) was kept too.

## History
- Originally a single `index.html` (about 437 KB). The earliest version rewrote itself and stored photos in the page (`DATA`, `buildDoc`, `commit`); it later moved to storing data on GitHub, leaving dead code behind.
- 2026-11: refactored into `css/` + `js/` and removed dead code, with behaviour and visuals unchanged; also fixed 「＋ 加一个人」 not focusing the new input, and several window listeners that were never removed.
- 2026-11: fixes after a full review: over-long expense file names (old data was deleted first), auto-update really taking 6 minutes, old expenses not matching after a member rename, memory build-up in Traditional mode, and needless 404 requests for decorations.
- 2026-12: edits, vote changes and paid marks now write before deleting (previously a dropped connection could lose the record).
- 2026-12: members with expenses can no longer be removed; a notice appears when data cannot be read; the service worker no longer stores error responses.
- 2026-12: data moved from `main` to the `data` branch (older data commits remain in `main` history); Escape closes dialogs; clearer upload messages; unused CSS classes removed.
