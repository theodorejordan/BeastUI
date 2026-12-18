---
"@beastui/tokens": minor
"@beastui/preact": patch
---

Tokens: removed three that nothing read, `--b-size-glyph-lg`, `--b-font-weight-light` and `--b-color-play-red` / `-gold` / `-green`. If you used one, copy its value into your own stylesheet (32px, 300, and the three reds, golds and greens of a card game). Preact: one internal class-joining helper instead of nine copies, no change to what renders.
