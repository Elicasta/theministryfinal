# Before We Begin Again
Standalone December 31 lesson inside The Ministry. Routes use /reflection/index.html with view=host, manuscript, projector, floor (also confidence), attendee, or preview. The presenter opens directly from any browser, with no passwords, tokens, device pairing or accounts. The live cue endpoint is intentionally open for this lesson; any visitor can send valid cue commands. Public projector and attendee UIs do not expose controls. Preview never writes live state. Attendee answers are browser-local (not secret against other device users), exportable and erasable; no attendee answers are transmitted. The projector only reads cue position and timer. A new, separately HMAC-namespaced row in the existing private relay table is lazily created on the first valid live take. No new schema and no existing live room is touched. Multiple presenter devices can control the same lesson; revision checks prevent stale writes.

Test with node --test tests/reflection.test.mjs; the browser rehearsal uses an isolated mocked storage adapter and can be run with node scripts/test-reflection-browser.mjs after installing Playwright and Chromium.

The original charcoal/bronze artwork is reused on every slide; Scripture slides apply a warm monochrome inversion with contrast overlay. The image is preloaded once. The iPad manuscript includes all five questions, scripture, speaking notes and synced live controls. Reflection branding reads Cornerstone Christian Fellowship.

The confidence monitor reuses the existing AD26 floor layout, with current cue, next cue, gray manuscript, local clock, cue number and remaining reflection countdown. It reads only the Reflection relay and does not send cue changes.

Manuscript clicker: PageDown/Right/Down/Space advance; PageUp/Left/Up go back. While a reflection countdown is active, clicker commands are ignored until it expires or is manually cleared; no cue advances automatically. Touch controls remain available as an override. Normal HID devices send these keys; keep the manuscript tab focused.

The manuscript shows the shared elapsed teaching timer and local clock. The first-slide arrow resets the teaching start timestamp, returns to the title and clears any active reflection countdown. Normal cue changes and reflection timers preserve teaching time. No schema change; older relay rows start with an unset teaching time until the next valid slide action.

Taking the title (slide zero) explicitly also starts or restarts the shared teaching timer; opening or refreshing a page is read-only. Advancing from an already-displayed but untaken title starts timing as a fallback. Subsequent cues preserve the elapsed time.

The floor monitor footer now shows wall clock, elapsed teaching time from the same shared starting timestamp as the manuscript, and remaining reflection time. Cue number moved into NOW heading. Current, next, and manuscript typography increased and long scripture passages still auto-fit.
