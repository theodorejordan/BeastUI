# @beastui/tokens

## 0.4.0

### Minor Changes

- 7c0bf04: An app can set its own accent: `--b-color-accent` and `--b-color-on-accent` colour the primary button and what is on or chosen (checkbox, radio, switch, slider, progress, multi-select). `--b-font-family-control` and `--b-font-family-title` set the typeface of controls and titles, `--b-seg-fill` fills the picked segmented option. Nothing changes by default.
- 7b933de: New `Separator`: a line or a dot, between blocks or inside a row, with an optional label. New tokens `size.dot` and `size.dot-small`.

## 0.3.1

### Patch Changes

- 15af630: A new curve token, `--b-easing-soft` (a plain ease-out), for fades and slides. The tooltip now fades in and out over `--b-duration-2` on it: the old curve was so front-loaded (89% of the way after 60 ms) that the fade read as none.

## 0.3.0

### Minor Changes

- 76d85f8: Tokens: removed three that nothing read, `--b-size-glyph-lg`, `--b-font-weight-light` and `--b-color-play-red` / `-gold` / `-green`. If you used one, copy its value into your own stylesheet (32px, 300, and the three reds, golds and greens of a card game). Preact: one internal class-joining helper instead of nine copies, no change to what renders.

## 0.2.0

### Minor Changes

- 8026841: Modal and drawer: one inset everywhere, and parts to compose.
  
  - The header, the body and the footer share one inset on every side, the new `--b-inset-modal` (16px). Two parts are one inset apart. The header was 12px high and 24px wide on its sides; it is now as tall as the title's line plus the inset, the close button's X one inset from the corner. Give the close button the class `b-modal-close` for that alignment.
  - `data-divided` on the `<dialog>` draws a hairline between the parts, with the inset on each side.
  - Every part is optional. With none, the content goes straight in the `<dialog>`, which pads and scrolls itself.
  - **Breaking, Preact:** `title` and `footer` are gone. Compose `ModalHeader`, `ModalBody` and `ModalFooter` instead (any of them, or none); `closeLabel` moves to `ModalHeader`; `divided` turns the lines on. Without a `ModalHeader`, name the modal with `aria-label`.
  
  ```tsx
  <Modal open={open} onClose={close} divided>
    <ModalHeader>Rename file</ModalHeader>
    <ModalBody>…</ModalBody>
    <ModalFooter>…</ModalFooter>
  </Modal>
  ```

## 0.1.7

### Patch Changes

- 3b69626: A cohesion pass across components.
  
  - Tool theme: every interface text takes the lowercase voice, the menu items, titles (alert, empty state, dropzone, modal, veil), descriptions, field hints and errors, tooltips and placeholders included. `.b-keep` keeps text as written, and now also resets `--b-case` for what it holds.
  - Segmented control: the button's text size (14px, 13px when small).
  - Small controls (a button in a table row, a small segmented control, the tree's toggle) take the new `--b-radius-control-small`: 4px, 2px in tool, a pill (16px) in playful. In tool, where they are drawn 20px high, their target reaches 24px (WCAG 2.5.8) through an invisible margin (`--b-reach-small`). Buttons in a table row are centred in it.
  - Chevrons, the select's chevron and the number input's − and + are drawn at the UI stroke (1.5px, 1px in tool), like the icons. The select's chevron is muted, like the others.
  - Table: a selected row's edge is `--b-line-current`, as in the tree (no edge in playful).
  - Tooltip: 28px high (32 in playful), as specified; it was 30.
  - Playful: `font.line-height.3` is 28px (was 26), on the 4px grid.
  - Menu and listbox: a disabled item that takes the focus is not tinted.
  - Empty state: its actions sit 16px under the text, as the dropzone's.
  - The chevron no longer turns under reduced motion (the tree's rule pointed at an icon that is gone).

## 0.1.6

### Patch Changes

- 89d1641: A batch from the first app's feedback. Tooltip: its text wraps inside a table cell. Modal: the body has the same space above and below. Notifications: `--b-notifications-inset-block-end` keeps a bottom region clear of a fixed bar. Tokens: `--b-size-bar`, the height of a top bar. Tag: `data-variant="quiet"` for a lighter clickable tag. Button: `unavailable` (`aria-disabled`) is off but can still say why in a tooltip. Table: a chevron on the open button, and the detail opens with the segmented control's motion.

## 0.1.5

### Patch Changes

- 547373a: Add a homepage and keywords to the npm listing.

## 0.1.4

### Patch Changes

- 0f835d6: A larger type scale. Core and tool: the two smallest sizes go from 11/12px to 12/13px (body stays 14px; tool no longer overrides it to 13px, so tool reads 14px too). Playful: 13/14/16/18/26/44px with a 16px body, and its own line heights (16/20/24/26/32/48px).

## 0.1.3

No changes in this release.

## 0.1.2

### Patch Changes

- ac7c686: Tabs: switch between panels of content that share one place. CSS `.b-tabs` (the tab list: large size, one hairline, scrolls sideways when full) and `.b-tab` (muted text, ink when selected, a mark in the signal colour); `.b-tabs__mark` slides under the selected tab. In the playful theme the tabs are floating pills: a solid ink pill slides to the selected tab, a tinted one shows on hover, no line. The playful theme's signal colour is ink, no longer green. Preact `<Tabs>`, `<TabList>`, `<Tab>`, `<TabPanel>`: WAI-ARIA tabs keyboard (one tab stop, arrows, Home, End, right to left), `activation` automatic or manual, controlled (`value` + `onChange`) or not (`defaultValue`), disabled tabs skipped, the list scrolls to the selected tab, `keepMounted` panels.

## 0.1.1

No changes in this release.

## 0.1.0

### Minor Changes

- 8ddf643: First release of the stable API.

### Patch Changes

- c8b7e25: Form controls: radio group, switch, textarea and select, all on native elements. CSS `.b-radio-group` + `.b-radio`, `.b-switch` (`role="switch"`), `textarea.b-input`, and `.b-select` (the field's frame around a `<select>`; the open list is drawn like the menu where `appearance: base-select` exists). Preact `RadioGroup`, `Switch`, `Textarea` and `Select` (the last two take a `Field`'s wiring, like `Input`).
  
  Lists breathe: `--b-gap-row` is now 1px (playful keeps 4px) between tree rows, menu items and select options. Group labels in the menu and the select are one style: light (new `--b-font-weight-light`, 300: load Inter Tight 300), `--b-color-text-label`, in capitals with a little tracking (`--b-case-label`, `--b-tracking-label`; lowercase in tool).
  
  Menu items and select options show the hand cursor like every other target (`not-allowed` when disabled).
- 411e0c5: Tree: rows take new tokens, `--b-radius-row` and `--b-gap-row`, and the chosen row's mark takes `--b-line-current` and `--b-font-weight-current`. Core and tool are unchanged: square rows, edge to edge, the bold edge on the chosen one. Playful: pills with 4px between them, like its buttons, and the chosen row's name in medium instead of the edge. The focus ring follows the row's corners.
- b109b0f: `data-theme` works on any element, not only `<html>`: one part of the page can use another theme. Each themed element declares the tokens again, so the aliases (`--b-radius-control`, `--b-color-hover`, `--b-case`…) follow its own theme. The colour mode (`data-mode`) stays on `<html>`.
- b2bbf87: Skeleton: the shape of content on its way. CSS `.b-skeleton` wraps sample text (invisible, gives the size) or stands alone as one line; `data-shape="circle"` / `"block"`, `data-delay`; pulse from light to dark grey, still under reduced motion.
  
  Alert: a message that stays in the page. CSS `.b-alert` and its parts, `data-tone="danger"` / `"warning"`. Preact `Alert` (`tone`, `title`, `icon`, `actions`, `onDismiss`, `dismissLabel`).
  
  Token `color.warning-text`: the warning alert's title and icon, a yellow that keeps 4.5:1 on the warning tint.

## 0.0.4

### Patch Changes

- cf6bb89: Playful is rounder: radius 8 / 20 / 24 (was 5 / 10 / 15), so controls are pills; the checkbox keeps a 5px corner so it never reads as a radio.

## 0.0.3

### Patch Changes

- c0647f3: The modal and the drawer, on a native `<dialog>` opened with `showModal()`: inert page, Escape, focus kept inside and given back. `.b-modal` is a 400px box in the middle; `.b-modal.b-drawer` is the same on an edge (360px, `data-side="start"` for the other one), sliding in. Head, scrolling body and an optional foot. `Modal` and `Drawer` in Preact share one hook: `open` state to `showModal()`/`close()`, a click on the backdrop closes, focus back to the opener. New tokens: `--b-color-backdrop` and `--b-blur-backdrop` (2px), behind a modal; and `--b-color-veil` (a busy part of the page).

## 0.0.2

### Patch Changes

- 3b9d051: Field, checkbox and tag. Field: a label, a box with an optional unit, a hint and an error, wired with `aria-describedby` and `aria-invalid`; numbers have tabular figures and no spin buttons. CSS: `.b-field`, `.b-input`. Preact: `Field`, `Input`. Checkbox: a native checkbox drawn from tokens, with the mixed state. CSS: `.b-check`, `.b-checkbox`. Preact: `Checkbox`. Tag: filled, read only, neutral or warn. CSS: `.b-tag`. Tokens: `color.warning` and `color.on-warning`. Segmented control: options take the Button hover fill.
- 78771d8: Font size 3 is back: `font.size.3` (16px) with `font.line-height.3` (24px), for section headings. 14px to 20px left no step between body text and a panel title.
- 1761432: Table, and a see-through hover. Table: a native table with 36px one-line rows, a sticky header, a `data-grow` column that takes the room left and truncates (the table fits its box), right-aligned numbers, and selected rows (tint and bold edge). CSS: `.b-table`, `.b-table-sort`. Preact: `SortHeader`, `useSort` (ascending, descending, original order), `useSelection` (checkboxes with "select all", Shift+click ranges, Cmd/Ctrl+click on rows, a plain row click left to the app), `compareText`. Hover: `--b-color-hover`, a 6% ink tint that stacks over any ground; Button (secondary, quiet, danger in red) and the segmented control use it. Tokens: `color.danger` is darker in light mode and lighter in dark, so red text keeps 4.5:1 on a hovered row.

## 0.0.1

### Patch Changes

- 8d9abd9: First release: the tokens (three themes, light and dark), the CSS layers and base, and the Button (four variants, icon-only, disabled and pending).
