---
'@beastui/css': patch
'@beastui/preact': patch
---

Notification: news about something that just happened, in a corner of the screen, on the alert's box. CSS `.b-notifications` region (`popover="manual"`, `data-placement`), `.b-notifications__list`, `.b-notification` (comes in from its edge, `[data-leaving]` fades out), `.b-notifications__announce`. Preact `<Notifications>` mounted once + `notify()` / `dismiss()`: announced through live regions, leaves after 5 s (any tone; `duration` to change), clock paused on hover, focus and hidden tab, moves into an open modal, F8 to reach it.
