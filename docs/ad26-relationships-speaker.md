# Built for Relationships speaker system

Open /ad26/relationships.html on Eli's iPad. The continuous manuscript is the controller. Copy the independent floor and audience links, open them on the production computer and move each window to its display. Do not distribute pairing links to attendees. Double-click a display to enter fullscreen (browser support varies). The controller reports each receiver's acknowledgment, not just network subscription.

The floor receives Nigel prompts, private conversation cues and the session timer. The audience receives only explicit public cues. Invitations retain the floor return cue and do not advance the manuscript or audience. Reading or scrolling never sends cues. A receiver holds the last cue during a disconnect and requests a current snapshot on reconnect. Browser storage preserves the controller's state and reading preferences.

Cross-device connection uses the existing Ministry realtime adapter and its configured public broadcast channels with random, separate bearer tokens. These links are not authenticated user accounts; keep them private. Same-origin browser tabs work with BroadcastChannel even when realtime is unavailable. Cross-device offline operation still requires the separately delivered LAN server package; this hosted integration does not claim to be a LAN server. No database changes required.

The existing generic projector/ScreenCast workflow has an updated native fallback deck, but it is not the paired speaker output and does not follow these new cues. For this seminar use the two paired display links. The final interaction activities remain intentionally reserved. Status is ready for rehearsal, not stable/taught.
