# Features and functions

Part 1 lists user-visible features; part 2 lists every top-level function in each js file (check here before writing code, to avoid duplicating a helper).
For structure and conventions see [CLAUDE.md](CLAUDE.md); for data formats and pitfalls see [KNOWLEDGE.md](KNOWLEDGE.md). Update this file when functions are added, renamed or deleted.

# 1. Website features

🔑 = needs a GitHub token saved under 「照片管理」 on this phone.

| Feature | Description | Main code |
|---|---|---|
| **Itinerary** | 11 days, 35 check-in spots, plus transport / car pickup stops without check-in. Cards show time, description, address, phone, Google rating and hours, official page | `renderDays` `card` `utilCard` |
| **Day navigation** | The status bar lists every day plus expenses, shows the current day, and jumps on tap | `spy` `renderDays` |
| **Map navigation** | Google Maps / Waze from the current location to a spot; route between consecutive stops; whole-day route on walking / driving days | `goBlock` `leg` `dayTools` |
| **Distance and time estimates** | Kilometres and minutes per leg and per day (estimates; official times where available) | `est` `leg` |
| **Four themes** | Attack on Titan / K-ON! / Kyoto / Fukuoka; colours, decorations and wording change on scroll. Expenses, supplies and photo admin use a Japanese style | `spy` `TH` |
| **Check-in photos** | View; 🔑 upload (max 8 at a time, shrunk automatically); a spot with photos gets a stamp | `pick` `uploadPhotos` `card` |
| **Destination photos** | Reference photos; links to Google Maps when there are none; 🔑 upload | `gallery` |
| **Photo viewer** | Swipe, double-tap / pinch / wheel zoom, drag, swipe down to close, keyboard; shows time and uploader; 🔑 delete (press twice) | `openLB` |
| **All photos** | Grid view when there are many | `openGallery` |
| **Progress** | Spots checked in / 35, with a progress bar | `paintCount` |
| **Votes** | Up to 3 people per spot, like / dislike; see who voted; 🔑 vote, change, cancel | `voteBox` `editVote` `showVotes` |
| **Expense splitting** | Pick a day for total, category subtotals, details and the transfers needed; whole-trip total | `renderSplit` `settleList` |
| **Record expenses** 🔑 | Add / edit / delete: amount, 9 categories, payer, sharers, day, note | `expenseEditor` `delExpense` |
| **Mark paid** 🔑 | Tick off a transfer; asks for re-confirmation if the amount changes later | `togglePaid` |
| **Edit members** 🔑 | 2–8 people; old expenses follow a rename | `memberEditor` |
| **Currency** | Yen to ringgit; editable rate (stored on this phone only) | `rate` `myr` |
| **IG share image** | Pick up to 9 photos, adjust position and size; 9:16 story or 4:5 post; themed design or plain collage; share or download | `openSharePicker` → `openShareEditor` → `showPoster` |
| **Memoir** | Auto-laid-out A5 album (cover, contents, days, favourites, expense summary); flip, zoom, print or save as PDF | `openMemoir` `buildFlip` |
| **Simplified / Traditional** | Switch any time; remembered | `setLang` |
| **Name registration** | Required on first open; shown on uploads and votes; editable | `initNameChip` |
| **Refresh** | Automatic check every 3 minutes, or manual | `initRefresh` `loadRemote` |
| **Photo admin** | Save (checks write permission) / clear the token | `setupAdmin` |
| **Offline** | Works without network after one visit; can be added to the iPhone home screen | `sw.js` `manifest.json` |
| **Motion** | Wall rubble and shake, entrance animations, ripples, parallax, back to top; off under "reduce motion" | `hero` `motion` `js/fx.js` |
| **Decorations** | Images placed in the repo's `deco/` are displayed | `initDeco` |
| **Static info** | Date constraints, past events, car rental and driving permit notes | `index.html` |

# 2. Function index (12 files, 152 top-level functions)

## js/core.js — basic helpers (23)
| Function | Purpose |
|---|---|
| `el(t,c,txt)` | Create a DOM element (tag, class, text) |
| `lnk(c,txt,href)` | Create a link that opens in a new tab |
| `svgIcon(inner)` | Wrap line-icon markup in a 24×24 SVG string |
| `ic(n)` | Create an icon element by its `ICN` name |
| `plate(c,n,txt,href)` | Link button with icon + text |
| `lsGet(k)` `lsSet(k,v)` `lsDel(k)` | Read / write / delete localStorage; never throws when blocked |
| `myName()` | Name registered on this phone |
| `token()` | GitHub token, or an empty string |
| `devId()` | Random id of this phone (for votes), created on first call |
| `b64u(s)` `unb64u(s)` | Text ↔ URL-safe base64 (for file names); decoding failure returns an empty string |
| `pad2(n)` | Zero-pad to two digits |
| `fmt(iso)` | Format a time as `11/15 12:00` |
| `fmtDate(iso)` | Format a date as `2027.11.15` |
| `stamp()` | Current UTC timestamp, used to start new file names |
| `yen(n)` | Yen format `¥1,234` |
| `rate()` | Exchange rate, default 0.031 |
| `myr(n)` | Yen converted to `RM 0.00` |
| `msg(t)` | Show a message below the status bar; empty string hides it |
| `saving(on,txt)` | Show / hide the "saving" indicator |
| `firstPart(name)` | Part of a spot name before the full-width space |

## js/i18n.js — Simplified / Traditional (8)
| Function | Purpose |
|---|---|
| `lang()` | Current language, `sc` or `tc` |
| `T(s)` | Convert a string to the current language (for canvas and text set at runtime) |
| `tcv(s)` | Simplified to Traditional, phrases first, memoised |
| `convNode(n)` | Convert a node's text and attributes in place, remembering the originals |
| `applyLang()` | Apply the current language; in Traditional mode, start observing new nodes |
| `restoreSC()` | Stop observing and restore Simplified |
| `setLang(L)` | Switch language and save |
| `convIfTC(node)` | Convert a newly opened dialog immediately in Traditional mode |

## js/themes.js — themes and lookups (4)
| Function | Purpose |
|---|---|
| `themeOf(id)` | Spot id → theme code |
| `spotById(id)` | Spot id → spot data |
| `TT(id)` | Spot id → that theme's copy set |
| `dayOf(d)` | Day number (string) → that day's data |

Data: `TH` theme copy, `SPUNIT` expense dialog subtitles, `MMC` memoir colours.

## js/github.js — shared data reads and writes (20)
| Function | Purpose |
|---|---|
| `ghFetch(path,opt)` | Call the GitHub API; writes are queued and retried up to 4 times on 409/422/5xx |
| `okOrThrow(r)` | Throw the status code on HTTP failure |
| `nameFits(path)` | Whether the file name is within 255 characters |
| `ghPut(path,content,message)` | Create a file (content is base64) |
| `ghDel(path,sha,message,lenient)` | Delete a file; lenient skips the HTTP status check |
| `nextRev(prev)` | Revision tag for a replacement file, always higher than `prev` |
| `revNum(rev)` | Revision tag → number; none = 0 |
| `ghDelAll(files,message)` | Delete files in order, stopping at the first failure |
| `ghCleanup(files,message)` | Delete replaced files after a write; failures ignored |
| `filesOf(x)` | All files behind an expense / vote, leftovers first |
| `newestOnly(list,keyOf)` | Keep the newest revision per key; the rest go into `.old` |
| `parseTree(tree)` | Tree → photos per spot |
| `parseVotes(tree)` | Tree → votes |
| `parseExp(tree)` | Tree → expenses and members, applying renames |
| `alias(n)` | Old name → current name |
| `parsePaid(tree)` | Tree → paid marks |
| `applyTree(tree)` | Parse the whole tree and update all remote state |
| `loadRemote(force,maxAge)` | Read the tree. Resolves `true` = fresh, `false` = failed (cache used if present), `undefined` = cache used directly |
| `noData()` | True when reading failed and there is no cached copy |
| `S(id)` | Photos of a spot `{refs,refsMeta,shots,shotsMeta}` |

State: `REMOTE` photos, `VOTES` votes, `EXPS` expenses, `MEMS`/`MEMMETA` members, `PAIDS` paid marks, `TREE_SIG` tree fingerprint, `TREE_PATHS` file list.

## js/maps.js — maps and distance (14)
| Function | Purpose |
|---|---|
| `ll(p)` | Lat/lng string |
| `gmode(m)` | Travel mode → Google travelmode |
| `lbl(p)` | Name for navigation: Japanese name → query → lat/lng |
| `route(a,b,mode)` | Route URL from A to B |
| `dir(o,d,mode,wps)` | Route URL for any origin and destination |
| `dayRoute(pts,mode)` | Whole-day route URL, max 9 waypoints |
| `go(b,mode)` | Navigation URL from the current location |
| `place(s)` | URL that opens the spot in Google Maps |
| `waze(p)` | Waze URL |
| `goBlock(s,mode)` | Google Maps + Waze button pair |
| `hav(a,b)` | Straight-line distance (km) |
| `est(a,b,mode)` | Estimated real distance and minutes `{km,min}` |
| `kmTxt(k)` | Format as metres or kilometres |
| `short(n)` | Shorten spot names on legs |

## js/votes.js — votes (7)
| Function | Purpose |
|---|---|
| `sheet(title,sub,kon)` | Vote dialog shell (`kon` is the theme code) |
| `voteCls(v)` `voteTxt(v)` | Class / text for a vote |
| `showVotes(s)` | Dialog: who voted what |
| `editVote(s)` | Dialog: choose like / dislike |
| `voteBox(s)` | Vote row on the card |
| `vote(id,val)` | Write a vote; pressing the same one again cancels it |

## js/itinerary.js — itinerary view (15)
| Function | Purpose |
|---|---|
| `shotCols()` | Check-in thumbnail columns: 3 on phone, 4 on desktop |
| `originOf(s)` | Starting point of the day's first leg |
| `gallery(s,st)` | Destination photo area (large image + thumbnails) |
| `moreBtn(label,bgSrc,n,word,onclick)` | "+N more" tile |
| `card(s,no,mode)` | Check-in spot card |
| `utilCard(s,mode)` | Transport / car pickup stop without check-in |
| `leg(a,b,mode,s)` | Leg between two stops |
| `fukTop(D)` | Title illustration for Fukuoka days |
| `kyoDecor(sec)` | Maple leaves and torii for Kyoto days |
| `konDecor(sec,D)` | Notes, whiteboard and instruments for the K-ON! day |
| `sticker(theme,no)` | Theme sticker at the card's top right |
| `dayTools(D,pts)` | Whole-day route button + movement estimate |
| `dayStrip(D)` | Expense strip in each day section |
| `renderDays()` | Redraw itinerary, expenses and progress. External callers use `build()` |
| `paintCount()` | Update the progress text in the status bar |

## js/photos.js — photos (10)
| Function | Purpose |
|---|---|
| `initPicker()` | Create the hidden file input |
| `pick(id,kind)` | Open the photo picker (`shots` check-in / `refs` destination) |
| `shrink(file)` | Shrink to 1280px long edge, JPEG 0.72 |
| `uploadPhotos(id,kind,files)` | Upload one by one, max 8 |
| `markImg(img)` `markLoaded()` | Remove the placeholder once thumbnails load (one / check all) |
| `openLB(id,kind,i)` `closeLB()` | Open / close the photo viewer |
| `openGallery(id,kind)` `closeGallery()` | Open / close all photos |

## js/split.js — expenses (23)
| Function | Purpose |
|---|---|
| `catName(c)` `cico(c)` | Category name / icon |
| `avatar(n)` | Round avatar with the name's first character |
| `selectSplitDay(d)` | Switch the selected day and remember it |
| `splitShares(a,w,p)` | How one amount is split, including the remainder |
| `settleList(list)` | Paid, share, balance per person and the transfers `{paid,share,bal,tx}` |
| `sumOf(list)` | Total amount |
| `dayExps(dy)` | All expenses of a day |
| `paidMarks(dy,t)` | All paid marks of a transfer |
| `paidMark(dy,t)` | The mark to show (current amount preferred) |
| `dayStatus(dy)` | Count, transfers, unpaid count and total of a day |
| `hasExps(m)` | Whether a member appears in any expense (then they cannot be removed) |
| `expPut(obj,oldMeta)` | Write an expense; with oldMeta it is an edit (writes a new revision, then deletes the old file) |
| `memPut(list,aliasMap)` | Write the members file, then delete the old one |
| `mergeAlias(base,renames,members)` | Merge new renames into the alias map |
| `togglePaid(dy,t)` | Mark / unmark as paid |
| `delExpense(e,btn)` | Delete an expense (press twice) |
| `splitSheet(title,unit,th)` | Expense dialog shell |
| `okCancel(card,okTxt,ov)` | Add OK / cancel buttons; returns the OK button |
| `memberEditor()` | Edit members dialog |
| `expenseEditor(old,dayD)` | Add / edit expense dialog |
| `splitTable(rows,cls,signCol)` | Paid / share table |
| `renderSplit()` | Redraw the whole expense section |

## js/memoir.js — memoir (3)
| Function | Purpose |
|---|---|
| `openMemoir()` | Gather data, lay out A5 pages and open |
| `buildFlip(ov,pages)` | Build the flippable book (two-page spread at ≥1000px); returns a cleanup function |
| `openPageZoom(list)` | Magnifier, 100%–300% |

## js/share.js — IG share images (13)
| Function | Purpose |
|---|---|
| `openSharePicker(id)` | Step 1: choose size, style, photos |
| `openShareEditor(id,sel,fmt,style,isKon,back)` | Step 2: adjust each cell (`isKon` is the theme code) |
| `showPoster(r,id,fmt,sty,kon)` | Step 3: preview, share / download |
| `makePoster` | Draw the Attack on Titan design |
| `makeKonPoster` | Draw the K-ON! design |
| `makeKyoPoster` | Draw the Kyoto design |
| `makeFukIllus` | Draw the Fukuoka design |
| `makePlain` | Draw the plain collage |
| `layoutRows(n,fmt)` | Photos per row for n photos |
| `drawAdj(x,im,rx,ry,rw,rh,a)` | Draw a photo into a cell with adjustments |
| `finishCanvas(c,mode,cells,imgs,W,H)` | Output the background or the finished JPEG |
| `loadCORS(src)` | Load a photo so the canvas can be exported |
| `svgImg(svg)` | SVG string → image |

All five `make*` functions take `(id,idxs,fmt,adj,mode)`; `mode==='bg'` draws only the background and returns cell positions.

## js/ui.js — page layer (12)
| Function | Purpose |
|---|---|
| `build()` | **Call this whenever data or the view changes**: redraws and updates scroll state and animations |
| `dataNotice()` | Show / clear the "cannot read data" message (called by `build()`) |
| `spy()` | Work out the current day; switch theme and navigation |
| `motion()` | Entrance animations and the stamp animation for new check-ins |
| `closeTopDialog()` | Escape: close the topmost dialog |
| `placeRubble()` | Position the rubble at the wall breach |
| `shake(w)` | Shake the wall |
| `hero()` | Start the hero animation |
| `initDeco()` | Load `deco/` decorations |
| `setupAdmin()` | Photo admin: check, save, clear the token |
| `initRefresh()` | Refresh button; locked for 20 seconds after use |
| `initNameChip()` | Name button and registration dialog |

## Files without top-level functions
- `js/main.js`: startup (insert page shell → bind events → `build()` → read GitHub → `build()` again → check every 3 minutes → register service worker).
- `js/fx.js`: two independent blocks: motion effects (`scan` scroll reveal, ripples, `par` parallax, back to top) and `watch` (pauses off-screen animations).
- `js/data/*.js`: data only: `DAYS` / `SPOTS`, icons, the `TC` Simplified/Traditional table.
- `sw.js`: caches all files on install, clears old versions on activate, network first then cache on fetch.

# 3. Common recipes
- **Write data**: check `token()` → `saving(true)` → `ghPut` / `ghDel` → `loadRemote(true)` → `saving(false)` → `build()`; report failures with `msg()`.
- **Add a spot**: edit only `js/data/trip.js`; `id` must be unique site-wide; then check the Traditional display.
- **Add an expense category**: `CATS` (split.js) + `CATI` (icons.js) + the `.c-<category>` colour in `css/split.css`.
- **Add a theme**: `TH` / `SPUNIT` / `MMC` (themes.js), `NAMEBOX` and `spy()` (ui.js), `sticker` / `renderDays` (itinerary.js), the maker in `openShareEditor` (share.js), copy in `splitSheet` / `renderSplit` / `dayStrip`, plus a new css file.
