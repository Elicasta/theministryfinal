# ChatGPT / AI development log

Shared project handoff for all AI assistants and human contributors. Read before editing; append an entry after authorized work. Old entries are historical; verify against current code. Do not store secrets or raw chat transcripts.

## Current handoff — 2026-12-16
- Production: https://theministry.vercel.app
- Apostolic Day: December 18–20, 2026, Orlando.
- Prior audited main commit: f908249250b8c757046be519dff410f3d2621714 (Embed approved Journey and Word artwork). Vercel status was successful.
- Live audit reported 35/35 artwork assets ready (Journey 26, Word 9), both themes working, sampled slide navigation and text fitting passing. Journey 54 slides; Word 76 expanded / 27 teaching-only.
- Hardening workflow [49918317251](https://github.com/Elicasta/theministryfinal/actions/runs/49918317251): 192/198 tests passed, six failed with scriptureParagraph not defined. Helper exists in engine/engine.js; isolated test harness omits it, strongly suggesting test setup defect. Production Spanish displays still need verification.
- Prior audit reported homepage ReferenceError: oldBuildBible is not defined (index.html around line 7273; oldBuildBibleBank naming mismatch). Reconfirm against current main before fixing.
- Outstanding: physical projector and Spanish TVs, multi-device synchronization, actual mobile/iPad testing, exhaustive slide/theme visual QA, offline rehearsal, and measured performance/accessibility. Avoid unnecessary redesign immediately before event.

## History (append new entries below)

### 2026-12-16 — ChatGPT — read-only application audit
- Scope: GitHub source, CI logs, live Vercel UI, seminar artwork, themes, navigation and media preview.
- Changes: none; no code edits, commits or deployment changes during the audit.
- Findings and follow-up: see current handoff above. No full device or performance certification.

### 2026-12-16 — ChatGPT — establish shared AI handoff
- Requested by Eli: create a repository log that future chats and AI editors read before edits and update after work.
- Documentation: CHATGPT_LOG.md, AGENTS.md, CLAUDE.md and .github/copilot-instructions.md.
- Decision: one canonical log, with tool-specific instruction pointers; no application logic changes.
- Verification: repository file creation/readback to be checked; no application test run required for documentation-only changes.
- Next: future editors should verify open audit issues and append results.

### 2026-12-16 — ChatGPT — synchronized display readiness review
- Scope: iPad presenter, confidence monitor, projector and Spanish side TVs.
- Reviewed AGENTS.md, current log, recent commits and engine/engine.js. Shared cue state, BroadcastChannel, Supabase realtime, three-second persisted-state polling, shared timer calibration and foreground/network reconnect hooks exist.
- Risk: failed persistent sync writes are discarded after reporting an error; a receiver missing the realtime message may remain stale until another successful cue. Investigate with isolated tests before changing production transport.
- Six prior Spanish display tests remain unresolved; scriptureParagraph is present in runtime but omitted by isolated test harness. No new test run or live multi-device verification performed.
- Next: isolated rehearsal of cue navigation, scripture overrides, blackout, timer, reconnect, and separate AD26 ScreenCast/Relationships relay workflows; verify physical displays at venue. Avoid changing active shared production session during tests.
- Changes: log only; no application code changes.

## Entry template (copy for each new entry)
### YYYY-MM-DD — contributor/tool — short task title
- Request / scope:
- Changes and affected files:
- Decisions / rationale:
- Verification (commands, outcomes, deployment status if checked):
- Known issues / limitations:
- Next steps:
- Commit / PR references (if available):

### 2026-12-16 — ChatGPT — synchronized display hardening
- Scope: unified iPad, projector, confidence and Spanish TV cue transport; AD26 Media Control and ScreenCast reconnect/navigation. Existing artwork, styling and manuscripts untouched.
- Changes: retry/coalesce failed persisted writes with bounded backoff and request timeouts; use the server-generated row updated_at as a conditional write token; read and adopt newer persisted cues instead of overwriting them. Initial config and SDK failures recover, foreground/online polling continues, and closed realtime channels can reconnect. Async lesson loading keeps the previous coherent display until the newest valid cue is ready. A Relationships receiver no longer resets the shared cue/timer on reload.
- AD26: retry startup and reconnect, version/sequence new absolute navigation commands and mirror cues, retry pending absolute commands briefly (never retry relative button presses). The dedicated Relationships manuscript relay already has revision-gated writes and retry polling; preserved its independent floor/audience/Nigel design.
- Spanish fixtures: include the real scriptureParagraph helper and compare rendered verse text with whitespace normalization; no source Scripture text modified.
- Verification: baseline 192/198; npm test 202/202 passing, including four new deterministic failure/retry/conflict/stale-load regressions. npm run check passed. git diff --check passed. Isolated Vercel Relationships preview cover rendered; no production cues dispatched.
- Browser QA: added scripts/test-sync-browser.cjs and GitHub Actions isolated-screen-sync job, with loopback mock state/realtime endpoints and external requests blocked, separate browser contexts and a fresh ScreenCast token. Local Chromium executable was absent, so the browser test has not yet passed locally. CI result and actual venue device/Safari/network/hardware rehearsal remain required before merging. No credentials, databases, production session or main deployment changed.
- Branch: hardening/sync-recovery; based on 83af766bdbfcebfba1a542a127513402d0dcfa08. Keep main untouched until the isolated browser run and rehearsal are reviewed.
- Follow-up: draft [PR #38](https://github.com/Elicasta/theministryfinal/pull/38), commit b3889496a27a4e0e7b6f7edc0ab567bfea2a16b0. GitHub Actions verify passed; browser job failed before executing because ubuntu-latest moved to Ubuntu 26.04, unsupported by pinned Playwright. Pin browser runner to Ubuntu 24.04 and rerun.
- Browser run [49944326940](https://github.com/Elicasta/theministryfinal/actions/runs/49944326940): isolated Chromium passed iPad, confidence, projector, two Spanish TVs (retry, missed cue catch-up, stale cue, timer, blackout), plus Journey, Word, Relationships paired navigation and blackout. Immediate Relationships receiver reload failed. Added tab-local, ten-minute pending-write outbox for reload recovery, accepted legacy fractional timestamps (clock calibration now rounds milliseconds), and added two regression tests. Local npm test 204/204 and npm run check passed; rerun isolated Chromium before merge.
- Browser run [49944675880](https://github.com/Elicasta/theministryfinal/actions/runs/49944675880) on 9cb10f602f395e5a91358dac3f310f3665991b5e: both verify and isolated-screen-sync passed. All five unified displays, all three ScreenCast decks, Relationships receiver reload, and no uncaught page errors. Added same-launch native Word/Journey receiver resume (session storage), and extended browser scenario with manual Scripture/clear, optional audience mirror and both native receiver reloads. Local regression still 204/204; extended browser run awaits verification.

### 2026-12-16 — ChatGPT — final isolated synchronization verification
- Verified application commit a7ff49ae71807a2c216541461627f2ae2f18260d, draft [PR #38](https://github.com/Elicasta/theministryfinal/pull/38). [GitHub Actions run 49944892528](https://github.com/Elicasta/theministryfinal/actions/runs/49944892528): both verification and isolated-screen-sync jobs passed. All 204 regression tests and hardening checks passed.
- Isolated Chromium used an iPad-sized touch viewport and independent 1920x1080 confidence, projector and two Spanish-TV contexts; verified reconnect, stale cue rejection, two failed writes, timer preservation, English/Spanish cue agreement, manual Scripture and clear, projector blackout/restore. All three AD26 decks passed paired cue navigation, optional audience mirror, blackout/restore and same-session receiver reload. No uncaught page errors; nine mock persisted writes.
- Scope limits: loopback simulated persistence/realtime, not production Supabase or actual physical iPad Safari/projectors/TVs. Dedicated Relationships manuscript relay was preserved and existing regression checks passed; it was not separately exercised through its full floor/Nigel UI in browser. Native deck resume restores the slide index; ScreenCast operator blackout remains controlled by the shared output state. Preview-only live Relationships cover checked without broadcasting. No production changes or active session writes.
- Keep PR draft until Eli approves a venue rehearsal and merge. No deployment to main was performed; prior historical entries above remain intact.

### 2026-12-17 — ChatGPT — merge synchronization hardening
- Eli explicitly authorized merging PR #38 to main. Latest branch checks (push 49945111802 and PR 49945120010) and Vercel preview passed before merge. GitHub confirmed merge commit 03cb764980b66b672dc156684446752a4e24aa0b.
- Production Vercel deployment was pending immediately after merge. No live cue actions or database writes performed. Physical venue hardware and dedicated Relationships floor/Nigel relay still require rehearsal. This log-only follow-up records the release decision; no application files changed.

### 2026-12-17 — ChatGPT — standalone Frontier youth room
- Scope: 17+ youth seminar; separate from the main auditorium. Six flexible teaching banks with independent KJV and point pads, activities, polls, anonymous questions, QR check-in, private notes, projector and timer.
- Files: frontier/, api/frontier.js, supabase/ad26-frontier.sql, tests/frontier.test.mjs, explicit Vercel route. Existing game engine reused with separate host storage and manual/explicit-code display mode only on Frontier host route.
- Decisions: independent state and private server-only tables; email/name event check-in (not verified identity), device-scoped private notes and anonymous questions without identity fields. Server host code required. No shared auditorium state or lesson changes.
- Verification: existing 206 tests passed; five new Frontier unit tests passed; hardening check passed; source syntax checked. No production session invoked.
- Limitations: real database migration and environment host code must be configured before cross-device use; email verification/account recovery and live device rehearsal remain outstanding. Keep main unchanged until preview is approved.

### 2026-12-17 — ChatGPT — Frontier activation and projector theme
- Eli approved isolated youth storage, preview host access, then production publication for public QR access. Applied the additive Frontier migration and verified all four tables have RLS enabled, no browser-role SELECT and service-role access; initialized welcome state. Configured separate preview and production host credentials without modifying existing env variables or the main lesson state.
- Projector: fixed stretched QR white container with square dimensions and consistent quiet zone; added four generated western landscape assets mapped to six youth banks, with darker Scripture overlay. Main auditorium artwork untouched.
- Baseline CI browser failure on main and initial Frontier branch is identical at the Relationships screen-sync wait (scripts/test-sync-browser.cjs:96); unit and hardening jobs pass. This issue predates Frontier; no auditorium code changed to mask it. Local browser binary unavailable; physical iPad/projector/phone rehearsal remains necessary.
- Production merge 06701aebe6a3459b9a8c3548d3400a758a4731a4 built successfully; public Frontier HTML returned HTTP 200. Smoke test found Vercel CJS loader cannot synchronously require the shared ESM content module; corrected it with a dynamic import and re-ran Frontier tests before redeploying.

### 2026-12-17 — ChatGPT — expanded Frontier visual teaching deck
- Scope: expand the existing youth-room deck using the Built for the Journey deck's chapter, Scripture, comparison, process, activity and response slide families as inspiration. Existing audience controls, host access, API, database and auditorium lessons unchanged.
- Added 121 selectable slides: six chapter openers; expanded Scripture and teaching pads (including transformation by the Spirit and Acts 2:4); practical scenarios; motives, obedience and discernment comparisons; decision filter; roadmap; private reflection and prayer. Eight original Frontier photo backgrounds; projector uses a letterboxed 16:9 canvas and distinct visual layouts.
- Added host-only riff prompts and a local-only preview route that cannot send live cues. All original cue IDs preserved. Source and tests: frontier/content.mjs, expedition.mjs, slide-layout.mjs, frontier.mjs, frontier.css, artwork, README, tests/frontier.test.mjs.
- Verification: npm test 214/214, npm run check passed. New tests cover every cue's renderability, scene assets, no public riff prompts, stable IDs, and expanded cue publication through the existing API. Local Chromium wrapper is present but executable missing; physical venue and browser layout rehearsal remain outstanding.

### 2026-12-17 — ChatGPT — guided Frontier sequence
- Eli asked for a Next option that follows a script while preserving freeform teaching; explicitly requested test and publish to main.
- Curated all 121 cues into a teaching flow with opener, core ideas, relevant Scriptures, application, discussion and closing prayer interleaved. Host Previous/Next shows current position and next slide title; manual pad jumps re-anchor the sequence, and crossing chapters follows the selected bank. Shared preview uses identical order. No changes to live state schema or the auditorium.
- Verification: 215/215 unit tests, including complete forward/backward traversal, cursor recovery after blackout, uniqueness and boundary handling; hardening passed. Browser layout and actual venue rehearsal remain separate.

### 2026-12-17 — ChatGPT — consistent Frontier capitalization
- Production commit 80dced906850777a8b1fa5f3ddbe8d5d48f9c988 was READY on Vercel. Browser verified all 121 preview cues at the available 1363px viewport with no content/foot overlaps, preview next/back and manual select; production host showed guided sequence and existing six-bank controls. No live cue was transmitted.
- Eli requested consistent capitals. Apply uppercase styling to headings, Scripture references and teaching-pad labels only; preserve verse text, paragraphs and facilitator prompts. Adjusted headline sizes to account for wider capital letters.
- Verification: 216/216 tests and hardening passed. Physical projector and actual iPad rehearsal remain outstanding.

### 2026-12-17 — ChatGPT — full-day Frontier sessions
- Request: add Session II (2:30–4:30) and Session III (5:00–7:30) including Easy Mode for separate speakers and participant continuity.
- Preserved 121 morning slide IDs; added 60 afternoon and 76 evening cues, unique bank/poll IDs, separate guided sequences, master session selection and explicit activation. New scoped controller writes cannot interrupt another live session. One youth QR/projector/participant identity; private session notes, shared moderated anonymous question queue, host-only poll history, six discernment rounds, timed breaks, evening service cues and local physical-team scoring. Existing isolated Bible Battle link remains optional. Main auditorium code and data unchanged.
- Scope/decisions: derive active session from existing bank, no migration; four-option polls preserve existing DB constraint, use two blocker polls. Worship songs and testimony participants pending user selection. Private notes remain device-based. No real production session writes.
- Verification: 218/218 unit tests and hardening passed. Added isolated Frontier browser job and fixture; local Chromium wrapper points to a missing executable, so actual browser run pending in CI. Physical iPad/projector/game rehearsal remains necessary.
- CI on initial full-day branch: all 257 projector preview slides passed layout inspection. Tablet browser found a sticky bank nav intercepting the poll controls at 1024px. Limit desktop sidebar height and remove sticky positioning on tablet/mobile; rerun actual end-to-end check. Existing unrelated Relationships sync timeout reproduced at test-sync-browser.cjs:96; no auditorium code touched.

### 2026-12-17 — ChatGPT — progressive Frontier item reveals
- All 33 existing multi-item cards now show one item at a time in place. Same 257 cue IDs and slide order. Guided Next/Previous automatically switch between item and slide navigation, including Easy Mode and isolated preview. Manual pad takes reset to the first item; Previous from the following slide returns to the last previously shared item.
- Persist current and maximum shared item in reserved per-cue entries in existing reveal history, atomically with room revision; public snapshots filter reserved tokens and expose only validated item progress. No database migration or auditorium changes. Phone live view shows only the current item; archive retains only previously shown prompts. Poll options stay visible together.
- Verification: 219/219 unit tests, hardening and diff checks passed. Expanded isolated browser test covers every item layout and real host/projector/phone navigation, reset, and archive behavior. Await CI and production deployment; no live room writes.

- First CI run: all 257 slides and 341 render states fit with no overflow; live item reveal worked on projector and phone. A browser assertion used rendered uppercase text but expected source case; corrected assertion to use textContent. Returning backward to a skipped card now opens its most recently shared item (or first), protecting unshared prompts.

### 2026-12-17 — ChatGPT — Frontier poster alignment and typography
- Prior progressive reveal deployment c5e4d381e1d57c9aa7e3bbdd17a05e65aa95065c was READY; 219 unit tests and the isolated browser flow passed 257 slides/341 states without overflow. Read-only state check verified original live cue and revision intact; unrelated auditorium sync timeout unchanged.
- Request: align Frontier slide objects left throughout and match the Frontier Night reference's playful condensed western-poster typography. Changed only youth projector/preview CSS, self-hosted OFL Oswald Bold and Barlow Condensed Bold Italic, font notices and layout tests. Strong condensed cream headlines, slanted accent headings, gold section markers, readable serif Scripture, left-aligned cards/chapter numbers/prayer/QR/poll/countdown/footers; retained color artwork and all 257 cues. No lesson or live state changes; auditorium untouched.
- Added automated font-load, common left-rail and phone-sized preview checks to existing 341-state browser rehearsal. Production deploy follows passing targeted tests.

### 2026-12-17 — ChatGPT — dedicated Frontier phone remotes
- Request: mobile-friendly remote for each of the three youth sessions. Added `view=remote&session=1|2|3` with dedicated phone shell, session links, scoped activation, persistent item/slide Next/Previous dock, readable prompt and guidance, searchable all-session-local slide/Scripture browser, poll and question controls, optional game host, local Session III team scoring, countdowns, blackout/restore, QR and full controller link.
- Shared existing authorization, room state, revision checks and take commands; no new DB/schema or auditorium changes. Locked/offline/inactive session controls disable; no live action on initial load. Existing iPad host remains as before except link to current session remote. CSS isolates all new rules to remote components.
- Verification: added unit tests for session scope and search and real Chromium tests for all three remote links, auth, activation, item reveal, poll, timer, scores, blackout/restore, lock, 390/320px bounds. Await CI. No synthetic production writes.

### 2026-12-17 — ChatGPT — Frontier phone zoom, attendance, live Q&A
- Added default-on per-device phone remote zoom lock under More; attendees and auditorium views retain their usual zoom settings. Host-only roster lists checked-in names without email or token identifiers.
- Named question submission is the new participant default with a clearly labeled anonymous checkbox. Legacy clients and existing anonymous records remain anonymous. Hosts can show pending questions with submitted name or ANONYMOUS, suppress a named attribution, and return without advancing the lesson or item. Public state exposes only the explicitly displayed question. No source identity is stored for anonymous questions.
- Additive migration `supabase/ad26-frontier-question-display.sql` applied to the Ministry database; no live cue or existing question rows modified. All three remotes and desktop host use the same Q&A and roster controls. 
- Verification: 223 tests and hardening passed locally; expanded isolated Chromium flow exercises consent, display, return, attribution suppression, roster, and zoom toggle. Actual iPhone Safari gesture behavior and projector rehearsal remain unverified. Await CI and production deployment; no synthetic production state writes.


### 2026-12-31 — ChatGPT — Before We Begin Again
- Added standalone New Year's Eve reflection lesson in `reflection/`, with 13 cues, five approved questions, KJV passages, presenter/preview/projector/attendee views, optional 2/5/8/10-minute timers and private browser-only reflection notes/export/clear. Linked from the existing lesson library without changing the unified engine or other lesson content.
- `api/reflection.js` shares the private relay table with an entirely separate HMAC-namespaced row, using existing host-code authentication and revision-safe writes. No schema or existing live room changed. The first authorized take initializes the new row. Read-only state calls never initialize anything.
- Targeted unit tests passed (2/2); JavaScript syntax checks passed. Local Chromium binary missing; isolated real browser rehearsal added to CI. Preview and production smoke checks pending. No production state writes performed.

- Vercel preview smoke test found CommonJS/ESM import incompatibility (`ERR_REQUIRE_ESM`); switched to the same dynamic import pattern used by Frontier. Targeted tests passed again. Rechecking preview and CI.

- Preview fixed API load (405 expected for GET before adding read-only GET support). CI unit tests passed; baseline Ministry hardening checks passed, with three unrelated existing AD26 Relationships assertions failing (confidence layout, deck count and private cue transport). Reflection browser runner used ubuntu-latest (26.04), unsupported by pinned Playwright; pinned to ubuntu-24.04 matching existing browser jobs. Added read-only GET state smoke-check path, tested no mutation.

- Final preview deployment `dpl_9w8N43Up1N32U7uTjMUwHGehWm9n` READY; read-only `/api/reflection` returned 200, initial revision 0 from Supabase without writes. Reflection CI run 53025157951 passed unit tests plus isolated Chromium presenter unlock, projector cue sync, timer, five private notes areas, local reload, all 13 slide bounds and phone width. The three old AD26 assertions are outside this change; no existing teaching files altered. Publishing tested lesson with this log-only follow-up. Real two-device church rehearsal still recommended.


### 2026-12-31 — ChatGPT — one-tap Reflection presenter
- Removed typed unlock form and Frontier-code dependency from the standalone reflection lesson. Private presenter link exchanges a fragment token for a 30-day HttpOnly/Secure/SameSite=Strict device cookie; plain host link resumes on that browser, with optional disconnect. Only a hash is stored in Vercel configuration. Public readers cannot send cues; legacy typed codes no longer grant access. No production session or unrelated lesson changes.
- Added ongoing contributor rule: avoid typed unlock codes for future presenter/remotes; use remembered sessions or private one-tap links. Targeted local unit tests (2/2) and syntax checks passed; updated isolated browser test covers connection, reload and absence of password prompt. Preview CI and production checks pending.

- One-tap access CI 53026359006 passed isolated Chromium and unit tests. User requested stronger presentation design: added editorial opening with large italic title, restrained circular motif, oversized reflection numerals, cream Scripture compositions, and distinct closing. All original cues, wording, controls and note storage retained. Extended projector browser bounds checks; local syntax/unit tests passed. Await design preview CI before production.

- Final styled preview READY (dpl_FjN8TWFFwGhxny5VhZ6yKeD9MstZ); styles, app module, HTML and Supabase read-only state returned 200. Reflection CI 53026610030 passed one-tap access/reload, live sync, timer, private note persistence, all 13 projector layout bounds and phone width. Publishing tested code with log-only follow-up; no synthetic live writes.


### 2026-12-31 — ChatGPT — open Reflection presenter restored
- User explicitly confirmed the ordinary open, direct-link workflow for multi-device teaching. Removed presenter token verification, cookie/session/pairing and disconnect controls from Reflection; presenter works from any browser after initial read-only sync. Valid live commands are intentionally open to any visitor, isolated to this lesson. Revision checks and cue validation retained; casually cross-site browser writes blocked. Attendee notes remain local only and other lessons/admin features unchanged. Updated contributor instructions for future ordinary presenter controls.
- Targeted unit tests (2/2) and syntax checks passed. Expanded isolated browser test to exercise two separate presenter contexts and projector sync without credentials. Preview CI pending; no production state writes.

- Open presenter CI 53027251453 passed unit tests, two independent presenter contexts, projector sync, timer, local notes, 13 cue bounds and mobile width. Preview READY. Published tested open presenter without touching live state.
- Added two original generated photographic backgrounds (charcoal bronze ring and ivory stone arch), optimized to about 178 KiB combined, used behind existing editorial compositions. Added contrast overlays and preloads; browser test now decodes both assets and checks the selected artwork on every cue. No lesson content or audience data changed. Preview validation pending.

- Generated artwork CI 53027734535 passed browser and unit checks; production verified. No live writes.

### 2026-12-31 — ChatGPT — matching light artwork and iPad manuscript
- Reused the exact charcoal ring image with a warm monochrome CSS inversion on Scripture slides; removed the extra preload. Added a dedicated manuscript route with full teaching sequence, live cue controls and countdown, using existing open multi-device workflow. Updated Reflection branding to Cornerstone Christian Fellowship only. Approved questions, Scripture, API and other lessons unchanged. Preview tests pending.

- First manuscript rehearsal confirmed synchronized navigation, sizing and timer start/clear. Test incorrectly required an empty clock element to be visible; corrected assertion to wait for the actual empty text. Re-running browser test before publish.

- Manuscript/inversion browser CI 53030144001 passed and production verified without changing live state.

### 2026-12-31 — ChatGPT — Reflection floor confidence monitor
- Reused existing Relationships confidence monitor layout and adapted only the Reflection view: current and next cue, gray manuscript, local time, cue number and reflection countdown. No changes to other monitor routes, presenter access or relay. Browser rehearsal checks all 13 floor cues, layout, timer, and no live writes from floor. Preview and tests pending.

- Reflection confidence monitor CI 53031977388 passed and production verified read-only.

### 2026-12-31 — ChatGPT — manuscript clicker
- Added standard keyboard/HID presenter keys for the manuscript (PageDown/PageUp, arrows, Space when not on an interactive control). Active countdowns lock hardware key cues until expiry or manual clear. No auto-advance, no automatic timer start, no changes to touch controls or other lessons. Manuscript follows the accepted clicker cue and shows readiness/hold state. Tests exercise page navigation, hold, manual clear, simulated expiry, and existing live synchronization. Preview validation pending.

- Manuscript clicker CI 53036994040 passed, production verified.

### 2026-12-31 — ChatGPT — teaching timer and first-slide restart
- Added shared teaching start time inside existing Reflection JSON state, independent of the reflection countdown. Manuscript shows elapsed teaching time and local clock; first-slide arrow explicitly returns to title, clears reflection countdown, and restarts elapsed time; ordinary previous/next/clicker moves preserve time. Old rows read safely with no timestamp, no schema migration or live state mutation. Isolated model, API and browser tests extended. Preview pending.

- Teaching timer/first-slide restart CI 53046666818 passed; production verified read-only.

### 2026-12-31 — ChatGPT — title starts teaching time
- Explicitly launching slide zero now starts or restarts the shared teaching timer (and clears reflection countdown), using the same server transition as the first-slide arrow. Manuscript title cue labeled Launch title / start timer. Opening a page is read-only; moving forward from an untaken title retains fallback start. Unit and isolated browser assertions cover title launch after an earlier clock. Preview pending.

- Title start CI 53048279665 passed; production verified live state read-only.

### 2026-12-31 — ChatGPT — floor time and readability
- Added the same shared elapsed teaching time on the floor monitor; moved cue number to NOW header while retaining local time and reflection countdown. Increased current/next/manuscript text and timer sizes, preserving auto-fit for long verses. Browser checks clock agreement, reset, and all 13 cue bounds. No live writes, other routes unchanged. Preview pending.
