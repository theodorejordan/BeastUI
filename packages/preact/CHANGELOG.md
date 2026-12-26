# @beastui/preact

## 0.4.0

### Minor Changes

- 7c0bf04: An app can set its own accent: `--b-color-accent` and `--b-color-on-accent` colour the primary button and what is on or chosen (checkbox, radio, switch, slider, progress, multi-select). `--b-font-family-control` and `--b-font-family-title` set the typeface of controls and titles, `--b-seg-fill` fills the picked segmented option. Nothing changes by default.
- 77db8cd: `RadioGroup` takes a `hint` and an `error`. `Select` takes groups of options. `Tooltip` takes `align`. `Field`, `RadioGroup`, `SegmentedControl`, `MultiSelect` and `Tree` pass `id`, `data-*` and `aria-*` to their element.
  
  A disabled radio group now fades its legend and options, not its whole box.
- a6882f8: `Menu` opens on right-click with `openOn="contextmenu"`: at the pointer, or under the focused element with the Menu key or Shift+F10. `onBeforeOpen` tells which element it is about. `Tree` rows carry their item's id in `data-item`.
- 7b933de: New `Separator`: a line or a dot, between blocks or inside a row, with an optional label. New tokens `size.dot` and `size.dot-small`.

### Patch Changes

- Updated dependencies [7c0bf04]
- Updated dependencies [77db8cd]
- Updated dependencies [da7fd49]
- Updated dependencies [7b933de]
  - @beastui/css@0.4.0

## 0.3.1

### Patch Changes

- Updated dependencies [15af630]
  - @beastui/css@0.3.1

## 0.3.0

### Minor Changes

- 409cd81: One API vocabulary across the components. Breaking, so a minor while we are on 0.x. Migration, old name to new name:
  
  | Where | Before | After |
  |---|---|---|
  | Preact, every component | `className` | `class` |
  | CSS, parts of alert, dropzone, empty, field, input, notifications, number, seg, select, tabs | `.b-alert__title` (BEM `__`) | `.b-alert-title` (`.b-<component>-<part>`) |
  | Button | `variant="danger"`, `data-variant="danger"` | `tone="danger"`, `data-tone="danger"` (on a secondary button) |
  | Tag | `data-variant="warn"` | `data-tone="warning"` |
  | Dropzone | `data-disabled` | `aria-disabled="true"` |
  | Progress | `size="thin"`, `data-size="thin"` | `size="small"`, `data-size="small"` |
  | Table | `data-select` (checkbox column) | `data-selection` |
  | Checkbox, radio, switch | `.b-check` (label row) | `.b-choice` |
  | Preact | `import { Button } from '@beastui/preact/button'` | `import { Button } from '@beastui/preact'` |
  
  New, not breaking: `Tab`, `TabList`, `TabPanel`, `Menu`, `MenuItem`, `MenuGroup`, `Popover` and `Tooltip` pass `id`, `data-*` and `aria-*` to their element (the box, for Menu, Popover and Tooltip), so a `data-test-*` has somewhere to go. An `id` on Menu, Popover or Tooltip names the box. The naming rules are written in the Installation page.

### Patch Changes

- 76d85f8: Tokens: removed three that nothing read, `--b-size-glyph-lg`, `--b-font-weight-light` and `--b-color-play-red` / `-gold` / `-green`. If you used one, copy its value into your own stylesheet (32px, 300, and the three reds, golds and greens of a card game). Preact: one internal class-joining helper instead of nine copies, no change to what renders.
- Updated dependencies [409cd81]
- Updated dependencies [f01474c]
  - @beastui/css@0.3.0

## 0.2.0

### Minor Changes

- 4561e40: Modal and drawer: `dismissible={false}` for a blocking state. No close button in `ModalHeader`, Escape and a click on the backdrop do nothing, and `onClose` becomes optional: only the app closes it, by setting `open` to false. When Chrome closes it anyway (Escape before any user activation gives no `cancel` to refuse), it opens again at once.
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

### Patch Changes

- 3783fac: SegmentedControl: the outline now sits exactly on the picked option. It was placed from whole-pixel measures (`offsetLeft`, `offsetWidth`), and options sized by their text are never whole, so it could be up to half a pixel off, which showed as a small shift when the control opened on a saved value.
- Updated dependencies [8026841]
  - @beastui/css@0.2.0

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
- df71672: Fixes from a review of the docs site.
  
  - Tool theme: a choice keeps its case. The options of a select and a multi-select, the chosen value in their box, and the labels of checkboxes, radios and switches are the user's data, so the lowercase voice leaves them alone. The interface words around them (labels, hints, placeholders, buttons, menus, group names) stay lowercase. `keepCase`, never released, is gone.
  - A group's name in a menu, a select or a multi-select is regular weight, not light: it read as a disabled option.
  - Menu and list rows take an inline padding of at least their own radius, so in playful their content no longer sits under the curve.
  - A disabled field fades its label, as a disabled radio group fades its legend. The hint and a slider's value stay readable.
  - A number input shows the not-allowed cursor when it is disabled and on a step button at a bound.
  - Slider: a grab cursor, grabbing while it moves; under a label row it sits the field's gap below the label, its whole height still the target.
- 0a99118: One shared disclosure chevron (`.b-chevron`): the tree and the table's open button draw the same shape, size, stroke, colour and turn. The tree's toggle now holds `<span class="b-chevron">` instead of an inline `<svg>`.
- Updated dependencies [3b69626]
- Updated dependencies [df71672]
- Updated dependencies [0a99118]
  - @beastui/css@0.1.7

## 0.1.6

### Patch Changes

- 89d1641: A batch from the first app's feedback. Tooltip: its text wraps inside a table cell. Modal: the body has the same space above and below. Notifications: `--b-notifications-inset-block-end` keeps a bottom region clear of a fixed bar. Tokens: `--b-size-bar`, the height of a top bar. Tag: `data-variant="quiet"` for a lighter clickable tag. Button: `unavailable` (`aria-disabled`) is off but can still say why in a tooltip. Table: a chevron on the open button, and the detail opens with the segmented control's motion.
- Updated dependencies [89d1641]
- Updated dependencies [437052a]
  - @beastui/css@0.1.6

## 0.1.5

### Patch Changes

- 9a416b3: Button: a `link` variant, a text action with no box (underlined, as tall as its line). Segmented control: a small size (`data-size="small"`, `size="small"` in Preact), one size step under a button. Tag: a clickable version, `<button class="b-tag">`, outlined. Field: a hint wraps at 60 characters. Table: buttons in a detail row keep the normal control size, so they line up with a segmented control beside them.
- 547373a: Add a homepage and keywords to the npm listing.
- Updated dependencies [9a416b3]
- Updated dependencies [547373a]
  - @beastui/css@0.1.5

## 0.1.4

### Patch Changes

- Updated dependencies [0f835d6]
  - @beastui/css@0.1.4

## 0.1.3

### Patch Changes

- ba7544d: The number input and the slider. CSS: `b-number` on the field's box with `b-number__step` buttons, `b-slider` on a native range, and `b-field__head` / `b-field__value` for a label row with a value. Preact: `NumberInput` (a text box with a numeric keypad, − and + held to repeat, clamped on blur) and `Slider` (a native range with its written value).
- Updated dependencies [ba7544d]
  - @beastui/css@0.1.3

## 0.1.2

### Patch Changes

- ac7c686: Tabs: switch between panels of content that share one place. CSS `.b-tabs` (the tab list: large size, one hairline, scrolls sideways when full) and `.b-tab` (muted text, ink when selected, a mark in the signal colour); `.b-tabs__mark` slides under the selected tab. In the playful theme the tabs are floating pills: a solid ink pill slides to the selected tab, a tinted one shows on hover, no line. The playful theme's signal colour is ink, no longer green. Preact `<Tabs>`, `<TabList>`, `<Tab>`, `<TabPanel>`: WAI-ARIA tabs keyboard (one tab stop, arrows, Home, End, right to left), `activation` automatic or manual, controlled (`value` + `onChange`) or not (`defaultValue`), disabled tabs skipped, the list scrolls to the selected tab, `keepMounted` panels.
- Updated dependencies [ac7c686]
  - @beastui/css@0.1.2

## 0.1.1

### Patch Changes

- 01d5772: Dropzone: a place to drop files, with a button that opens the file picker. CSS `.b-dropzone` and its parts (`__media`, `__title`, `__description`, `__actions`, `__status`, `__input`), states `data-dragging`, `data-reject`, `data-invalid`, `data-disabled`; `.b-dropzone-target` turns any region into a drop target. Preact `<Dropzone>` and `useFileDrop()`: files only, no flicker over children, `accept` checked on drop, `multiple` / `maxFiles` / `maxSize` / `validate`, every refusal with its reason, the window refuses drops beside the target, `name` posts with a native form.
- 90f3991: Notification: news about something that just happened, in a corner of the screen, on the alert's box. CSS `.b-notifications` region (`popover="manual"`, `data-placement`), `.b-notifications__list`, `.b-notification` (comes in from its edge, `[data-leaving]` fades out), `.b-notifications__announce`. Preact `<Notifications>` mounted once + `notify()` / `dismiss()`: announced through live regions, leaves after 5 s (any tone; `duration` to change), clock paused on hover, focus and hidden tab, moves into an open modal, F8 to reach it.
- Updated dependencies [01d5772]
- Updated dependencies [90f3991]
- Updated dependencies [abe047c]
  - @beastui/css@0.1.1

## 0.1.0

### Minor Changes

- 8ddf643: First release of the stable API.

### Patch Changes

- c8b7e25: Form controls: radio group, switch, textarea and select, all on native elements. CSS `.b-radio-group` + `.b-radio`, `.b-switch` (`role="switch"`), `textarea.b-input`, and `.b-select` (the field's frame around a `<select>`; the open list is drawn like the menu where `appearance: base-select` exists). Preact `RadioGroup`, `Switch`, `Textarea` and `Select` (the last two take a `Field`'s wiring, like `Input`).
  
  Lists breathe: `--b-gap-row` is now 1px (playful keeps 4px) between tree rows, menu items and select options. Group labels in the menu and the select are one style: light (new `--b-font-weight-light`, 300: load Inter Tight 300), `--b-color-text-label`, in capitals with a little tracking (`--b-case-label`, `--b-tracking-label`; lowercase in tool).
  
  Menu items and select options show the hand cursor like every other target (`not-allowed` when disabled).
- 1e83455: Menu and popover, on one base: `popover="auto"` (top layer, click outside and Escape for free). CSS `.b-menu` (`b-menu-item`, `-group`, `-label`, `-separator`, `data-tone="danger"`) and `.b-popover`. Preact `Menu`, `MenuItem`, `MenuGroup`, `MenuSeparator` (APG menu button keys, one highlight for pointer and keys, focus back to the button) and `Popover` (any content, non-modal, controlled with `open`/`onOpenChange`). Both take `side` and `align` (start, end, center).
  
  Tooltip, menu and popover now share the button's radius (`--b-radius-control`): core 8, tool 4, playful 20. The popover's padding is the control inset (12, playful 16).
- 200c0cf: MultiSelect: pick several values from a list. CSS `.b-listbox` (the open list: the menu's box, `.b-listbox-option` rows with a `.b-listbox-check` box drawn from `aria-selected`, `-group` and `-label` like the menu's) and `button.b-select` (the select's box on a button, the chosen labels cut as "PDF, CSV +2" with `.b-select__text`, `__value`, `__more`, `__placeholder`). Preact `MultiSelect` (`options` with optional groups, `value: T[]`, `onChange`, `placeholder`): the APG Listbox keys, the list stays open while picking, the box's name is the label then the whole value. `Field` now gives its label an id.
- b2bbf87: Skeleton: the shape of content on its way. CSS `.b-skeleton` wraps sample text (invisible, gives the size) or stands alone as one line; `data-shape="circle"` / `"block"`, `data-delay`; pulse from light to dark grey, still under reduced motion.
  
  Alert: a message that stays in the page. CSS `.b-alert` and its parts, `data-tone="danger"` / `"warning"`. Preact `Alert` (`tone`, `title`, `icon`, `actions`, `onDismiss`, `dismissLabel`).
  
  Token `color.warning-text`: the warning alert's title and icon, a yellow that keeps 4.5:1 on the warning tint.
- 2bfa8df: Tooltip: a short line that names or describes a control, on hover and keyboard focus. An ink box in the top layer (`popover="manual"`), so no overflow clips it. CSS `.b-tooltip`, Preact `Tooltip` (`content`, `mode` = description or label, `side`): hover delay with skip delay, hoverable, Escape closes the tooltip and not the modal around it, flips when there is no room.
- 4190d8b: Veil: one region of the page is busy, the rest stays usable. The content goes `inert` behind a card (title, progress, Cancel); a live region says the title only. CSS `.b-veil-region` and its parts, Preact `Veil` (`busy`, `title`, `content`, `actions`, `delay`).
- Updated dependencies [c8b7e25]
- Updated dependencies [1e83455]
- Updated dependencies [200c0cf]
- Updated dependencies [411e0c5]
- Updated dependencies [8ddf643]
- Updated dependencies [b109b0f]
- Updated dependencies [b2bbf87]
- Updated dependencies [2bfa8df]
- Updated dependencies [4190d8b]
  - @beastui/css@0.1.0

## 0.0.4

### Patch Changes

- Updated dependencies [333ee1b]
  - @beastui/css@0.0.4

## 0.0.3

### Patch Changes

- c0647f3: The modal and the drawer, on a native `<dialog>` opened with `showModal()`: inert page, Escape, focus kept inside and given back. `.b-modal` is a 400px box in the middle; `.b-modal.b-drawer` is the same on an edge (360px, `data-side="start"` for the other one), sliding in. Head, scrolling body and an optional foot. `Modal` and `Drawer` in Preact share one hook: `open` state to `showModal()`/`close()`, a click on the backdrop closes, focus back to the opener. New tokens: `--b-color-backdrop` and `--b-blur-backdrop` (2px), behind a modal; and `--b-color-veil` (a busy part of the page).
- 78eec45: The progress bar: how far a job has gone, or that one is running when its length is unknown. `.b-progress` (4px, or 2px with `data-size="thin"`) reads its state from the ARIA: no `aria-valuenow` = a segment that sways. A `Progress` in Preact sets the ARIA and the fill from `value` and `max`.
- dc21ec7: The table's detail row: a second row that opens under a row (the disclosure pattern). The row is the target, no arrow column: its name is a `.b-table-open` button for the keyboard, `data-open` marks the open row, `data-detail` the row under it (one tint for both, any height, text wraps; a selected row's edge runs down its detail). `useDetail` keeps the open rows, one at a time or several with `multiple`, and wires `aria-expanded` and `aria-controls`. `useSelection` treats a click on `.b-table-open` as the row's, so Cmd and Shift still select.
- 7e69307: The tree: nested items that fold (disclosure navigation). `.b-tree` rows with a toggle, a name and a count in the CSS; a data-driven `Tree` in Preact that keeps the open branches, or lets the app keep them. A parent is an item (chosen on click) or a group (`group: true`: the whole row folds it). The parents of the chosen item keep the hover tint (`data-trail`).
- Updated dependencies [c0647f3]
- Updated dependencies [78eec45]
- Updated dependencies [dc21ec7]
- Updated dependencies [7e69307]
  - @beastui/css@0.0.3

## 0.0.2

### Patch Changes

- 3b9d051: Field, checkbox and tag. Field: a label, a box with an optional unit, a hint and an error, wired with `aria-describedby` and `aria-invalid`; numbers have tabular figures and no spin buttons. CSS: `.b-field`, `.b-input`. Preact: `Field`, `Input`. Checkbox: a native checkbox drawn from tokens, with the mixed state. CSS: `.b-check`, `.b-checkbox`. Preact: `Checkbox`. Tag: filled, read only, neutral or warn. CSS: `.b-tag`. Tokens: `color.warning` and `color.on-warning`. Segmented control: options take the Button hover fill.
- 16ce9c7: Segmented control: pick one of 2–5 options, side by side. Native radios (one tab stop, arrow keys, form values); the picked option has no fill, one outline slides to it. CSS: `.b-seg`. Preact: `SegmentedControl`.
- 1761432: Table, and a see-through hover. Table: a native table with 36px one-line rows, a sticky header, a `data-grow` column that takes the room left and truncates (the table fits its box), right-aligned numbers, and selected rows (tint and bold edge). CSS: `.b-table`, `.b-table-sort`. Preact: `SortHeader`, `useSort` (ascending, descending, original order), `useSelection` (checkboxes with "select all", Shift+click ranges, Cmd/Ctrl+click on rows, a plain row click left to the app), `compareText`. Hover: `--b-color-hover`, a 6% ink tint that stacks over any ground; Button (secondary, quiet, danger in red) and the segmented control use it. Tokens: `color.danger` is darker in light mode and lighter in dark, so red text keeps 4.5:1 on a hovered row.
- Updated dependencies [3b9d051]
- Updated dependencies [16ce9c7]
- Updated dependencies [1761432]
  - @beastui/css@0.0.2

## 0.0.1

### Patch Changes

- 8d9abd9: First release: the tokens (three themes, light and dark), the CSS layers and base, and the Button (four variants, icon-only, disabled and pending).
- Updated dependencies [8d9abd9]
  - @beastui/css@0.0.1
