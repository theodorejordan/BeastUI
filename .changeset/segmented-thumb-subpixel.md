---
"@beastui/preact": patch
---

SegmentedControl: the outline now sits exactly on the picked option. It was placed from whole-pixel measures (`offsetLeft`, `offsetWidth`), and options sized by their text are never whole, so it could be up to half a pixel off, which showed as a small shift when the control opened on a saved value.
