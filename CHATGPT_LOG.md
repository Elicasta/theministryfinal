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
