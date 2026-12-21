---
'@beastui/tokens': patch
'@beastui/css': patch
---

A new curve token, `--b-easing-soft` (a plain ease-out), for fades and slides. The tooltip now fades in and out over `--b-duration-2` on it: the old curve was so front-loaded (89% of the way after 60 ms) that the fade read as none.
