---
"@beastui/tokens": patch
"@beastui/css": patch
"@beastui/preact": patch
---

A cohesion pass across components.

- Tool theme: every interface text takes the lowercase voice, the menu items, titles (alert, empty state, dropzone, modal, veil), descriptions, field hints and errors, tooltips and placeholders included. The select's value and options are lowercase too, like the multi-select's. `.b-keep` keeps text as written, and now also resets `--b-case` for what it holds; Preact `Select` and `MultiSelect` take `keepCase` for values that are content (names, codes).
- Segmented control: the button's text size (14px, 13px when small).
- Small controls (a button in a table row, a small segmented control, the tree's toggle) take the new `--b-radius-control-small`: 4px, 2px in tool, a pill (16px) in playful. In tool, where they are drawn 20px high, their target reaches 24px (WCAG 2.5.8) through an invisible margin (`--b-reach-small`). Buttons in a table row are centred in it.
- Chevrons, the select's chevron and the number input's − and + are drawn at the UI stroke (1.5px, 1px in tool), like the icons. The select's chevron is muted, like the others.
- Table: a selected row's edge is `--b-line-current`, as in the tree (no edge in playful).
- Tooltip: 28px high (32 in playful), as specified; it was 30.
- Playful: `font.line-height.3` is 28px (was 26), on the 4px grid.
- Menu and listbox: a disabled item that takes the focus is not tinted.
- Empty state: its actions sit 16px under the text, as the dropzone's.
- The chevron no longer turns under reduced motion (the tree's rule pointed at an icon that is gone).
