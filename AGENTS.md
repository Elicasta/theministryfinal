# AI contributor instructions — The Ministry

These instructions apply repository-wide to human and AI contributors, including ChatGPT, Codex, Claude and Copilot.

## Before editing
1. Read [CHATGPT_LOG.md](CHATGPT_LOG.md), especially the latest handoff and unresolved issues.
2. Check the current branch, recent commits, relevant files and any more specific contributor instructions. Treat historical log entries as context, not proof of current behavior.
3. Respect the user's authorized scope. Do not overwrite unrelated work, change live sessions, deploy, or alter credentials without authorization. If the task is read-only, do not edit application code.

## Presenter access
For ordinary Ministry lesson presentation controls, use the existing open, direct-link workflow across devices. No unlock codes, private pairing links, device permissions or account gates unless explicitly requested. Keep the projector and attendee interfaces free of live control buttons; do not apply this rule to unrelated admin, personal data or other sensitive features.

## Before finishing
1. Run relevant tests and inspect the diff where possible. Distinguish actual results from untested assumptions.
2. Append a dated entry to CHATGPT_LOG.md for every editing session or substantive audit, when repository writes are authorized. Include task, changes, files, decisions, verification, outstanding issues, and next steps. Include commit/PR references when available; never invent them.
3. Re-read the log before writing to preserve concurrent entries. Keep historical entries intact. Commit the log with the work whenever possible.
4. Never put API keys, passwords, tokens, personal data, private chat transcripts or confidential session links in the log. Summarize only project-relevant information.

The log is the shared handoff, not a substitute for Git history or tests. If you cannot read or update it, disclose that limitation to the user. Follow higher-priority instructions and user authorization.
