# The Great Frontier / AD26 youth room
Independent from the main auditorium. The six teaching banks run 10:10–12:30; welcome and icebreaker start at 10:00, and the 10-minute break starts at 11:20. Pads can be taken in any order. Scripture buttons take the full KJV passage independently of the teaching card.

## Routes
- `/frontier/?view=host` — host console and QR.
- `/frontier/?view=display` — dedicated youth projector (full-screen from browser).
- `/frontier/?view=join` — participant portal.
- `/games/host?room=frontier` — existing game engine with its own host storage and manual projector mode. Publish its six-character game code from the Frontier console. Its public join and explicit-code projector routes are embedded/linked; the permanent main game projector is not used.

## Enable preview
1. Run `supabase/ad26-frontier.sql` on the Ministry Supabase project (additive, private tables only).
2. Set a strong random `FRONTIER_HOST_CODE` for the intended environment only; the existing server-side Supabase URL and service-role/secret key are also required. Never expose the host code or service role to public users.
3. Open the host console and connect. Scan the displayed QR from a second device. Test a scripture, an anonymous question, a poll, private notes after reload, a countdown and an explicit-code game before class.

Participant check-in requests email and a name, but does **not** verify email ownership or merge accounts. The server uses a random device credential, hashed at rest, and HMAC-hashes the email. Notes are private to that device credential, saved locally and remotely, and exportable. Cross-device notes recovery requires a future verified-email login. Questions store no account identity. Polls store one vote per device credential, not per verified person. Host access is a server-validated secret, not the legacy public teaching controller. The projector/portal are read-only with respect to teaching state.

Local unit tests use a mock store and do not touch production. A live two-device rehearsal is required before relying on the real room. The feature deliberately does not use or change the main auditorium output or lesson state.

## Expanded visual deck
The 121-slide visual library is optional, not a scripted order. The six host banks retain independent point and KJV pads and now include additional visual teaching cards with facilitator-only riff prompts. Opening slides are in Departure. The audience receives only shared slide content; private prompts are not rendered on the projector or attendee portal.

Use `/frontier/?view=preview` to review every slide without host login, live cue writes, or touching the session. Choose any slide from the selector, or use the left/right arrow keys. Existing display and join URLs stay the same.

The host's guided sequence shows the current slide, position, and upcoming slide title. Previous/Next follow the curated teaching progression, with Scriptures and scenarios interleaved. Manually sending a different pad immediately moves the sequence cursor to that cue. Polls, games, and timers leave the underlying teaching cue in place. Moving forward restores teaching output; blackout retains the last known cursor. Local preview uses the exact same progression.

## Full day (Sessions I–III)
- Master controller: `/frontier/?view=host` (Session I defaults to full controls).
- Session II speaker: `/frontier/?view=host&session=2&mode=easy` (2:30–4:30 PM).
- Session III operator: `/frontier/?view=host&session=3&mode=easy` (5:00–7:30 PM).
- Rehearsal without broadcasting: `/frontier/?view=preview&session=2` or `session=3`.
- One existing QR, participant login and projector for the whole day.

Selecting a session is a local browse, not a live command. Connect with the existing host code, then confirm Start Session to switch the shared youth output. A controller scoped to an inactive session cannot take a cue, poll, timer or game. Previous/Next stop at the end of the selected session; jump to any cue or choose Full controls. Guided poll cards open voting and the timed break cards start the five-minute countdown. Close & reveal before advancing. Poll history is host-only. Questions are a shared moderated queue across the day; notes and revealed teaching are grouped by session/bank. No database migration required. The six-blocker poll uses two four-choice rounds to preserve the existing vote constraint. The physical team challenge has local score buttons; the existing optional Bible Battle engine still uses a separate explicit-code game. Speaker notes are intentionally excluded from displayed slides, not authentication-protected source content. Worship songs and assigned participants are still placeholders, not invented selections.

Automated browser rehearsal: start from an isolated in-memory store with `node scripts/test-frontier-browser.cjs` after installing Playwright/Chromium. Never run synthetic writes on the actual youth room.

### Progressive items
A multi-item teaching slide opens on item 1. NEXT ITEM and PREV ITEM use the same sequence controls, then NEXT SLIDE resumes the lesson. The slide total does not change. Selecting a pad starts that card over; going back from the next slide resumes at the highest previously shared item. Poll options remain simultaneous. Preview behaves the same without sending live cues. The audience sees the active prompt and can review only items already shared.

### Frontier Night typography
The projector and local preview share a single left rail across every cue, including progressive items, chapter numbers, prayer, cover QR and poll/timer screens. Locally served Oswald Bold and Barlow Condensed Bold Italic (SIL OFL; font notices in `fonts/`) provide condensed poster headlines while Scripture remains a readable serif. No font network dependency or changes to the host controller, participant portal, cue order or activation.

### Dedicated phone remotes
Use `/frontier/?view=remote&session=1`, `session=2` or `session=3`. All three are session-scoped, share the existing host code and live revision, and do not start a session simply by opening the URL. Connect, then explicitly start the selected session if needed. Guided Next/Previous stay in a thumb-accessible dock and advance items before slides. Teach shows the current prompt and private guidance; Slides searches the selected session; Participate contains live polls, named/anonymous questions, checked-in participant names and Bible Battle (local team scoring in Session III); More has countdowns, blackout/restore, room QR and full controller/preview links. The iPad/desktop host view is unchanged except for a phone remote link. No new database or credentials.

### Live Q&A and zoom lock
Questions use the check-in name by default; participants can turn on Submit anonymously. The host may display a pending question with its submitted attribution or suppress the name, then return to the exact underlying slide/item. Anonymous questions have no stored sender identifier. The host-only roster contains check-in names, not emails. Existing installations require the additive `supabase/ad26-frontier-question-display.sql` migration. Phone remotes have Zoom Lock on by default; turn it off in More if needed.
