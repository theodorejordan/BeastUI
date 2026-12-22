# @beastui/css

BeastUI's components as plain CSS classes. Zero JS, any framework, inside cascade layers so your own CSS always wins.

> Pre-1.0: the API can still change between minor versions.

```sh
npm install @beastui/css
```

## Use

Everything in one file:

```css
@import '@beastui/css/beastui.css';
```

Or only what you use:

```css
@import '@beastui/css/tokens.css';
@import '@beastui/css/base.css';
@import '@beastui/css/components/button.css';
```

```html
<button class="b-btn" data-variant="primary" type="button">Save</button>
```

`data-theme="core" | "tool" | "playful"` and `data-mode="light" | "dark"` on `<html>` pick the theme and colour mode. `data-theme` also works on any element, so one part of the page can use another theme. The mode stays the page's.

Fonts are not bundled: load Inter Tight (300, 400, 500), Outfit (300) and IBM Plex Mono (400) the way your app prefers.

## Components

| Component | Classes |
|---|---|
| Button | `b-btn`, with `data-variant` (`primary`, `secondary`, `quiet`, `link`), `data-tone="danger"` and `data-icon` for an icon-only square |
| Checkbox | `b-checkbox` on the input, `b-choice` on its label |
| Field, textarea | `b-field`, `b-input` (on an `<input>` or a `<textarea>`) |
| Number input | `b-input b-number` around the input, `b-number-steps` holding two `b-number-step` (`data-step="down"`/`"up"`) |
| Slider | `b-slider` on an `<input type="range">` (`--b-slider-value`, 0 to 1), `b-field-head` + `b-field-value` for the label row |
| Radio group | `<fieldset class="b-radio-group">` (`data-orientation="horizontal"`), `b-radio` on each input, `b-choice` on its label |
| Switch | `b-switch` on an `<input type="checkbox" role="switch">`, `b-choice` on its label |
| Select | `<span class="b-select">` around a native `<select>`; the open list is drawn like the menu where `appearance: base-select` exists |
| MultiSelect | `<button class="b-select" aria-haspopup="listbox">` (parts `b-select-text`, `-value`, `-more`, `-placeholder`) + `<div class="b-listbox" role="listbox" aria-multiselectable="true" popover="auto">`; parts `b-listbox-option` (`aria-selected`), `-check`, `-group`, `-label` |
| Progress | `b-progress` with `role="progressbar"`, `data-size="small"` |
| Modal, drawer | `<dialog class="b-modal">`, `+ b-drawer` on an edge (`data-side="start"`); parts `b-modal-head`, `-title`, `-body`, `-foot` |
| Empty | `<div class="b-empty">`; parts `b-empty-media`, `-title`, `-description`, `-actions`; `data-tone="danger"`, `data-frame="dashed"` |
| Veil | `<div class="b-veil-region">`; parts `b-veil-content` (`inert aria-busy`), `b-veil` (`data-delay`), `-frame`, `-card`, `-title`, `-body`, `-actions`, `-status` (`role="status"`) |
| Skeleton | `<span class="b-skeleton">sample text</span>` or an empty `<div class="b-skeleton">` (one line); `data-shape="circle"`, `"block"`; `data-delay`. The app sets `aria-busy` on the region, `aria-hidden` on the shapes |
| Alert | `<div class="b-alert">`; parts `b-alert-icon`, `-content`, `-title`, `-description`, `-actions`, `-close` (on a quiet icon button); `data-tone="danger"`, `"warning"` |
| Notification | `<section class="b-notifications" popover="manual" data-placement="bottom-end">` > `ol.b-notifications-list` > `li.b-notification` > `.b-alert`; `[data-leaving]` fades out; `.b-notifications-announce` live regions out of sight |
| Dropzone | `<div class="b-dropzone">`; parts `b-dropzone-media`, `-title`, `-description`, `-actions`, `-status` (`role="status"`), `-input` (hidden, opened by the button; needs a script); `data-dragging`, `data-reject`, `data-invalid`, `data-disabled`. `class="b-dropzone-target"` on any region: the same drag states inside its edge |
| Tooltip | `<div class="b-tooltip" role="tooltip" popover="manual">`; the script sets `top`/`left` |
| Menu | `<div class="b-menu" role="menu" popover="auto">`; parts `b-menu-item` (`role="menuitem"`, `data-tone="danger"`), `-group`, `-label`, `-separator` |
| Popover | `<div class="b-popover" role="dialog" popover="auto">` |
| Segmented control | `b-seg` |
| Tabs | `b-tabs` (`role="tablist"`) with `b-tab` buttons (`role="tab"`, `aria-selected`); panels are plain `role="tabpanel"`; `b-tabs-mark` + `data-mark`, `--b-tabs-x`, `--b-tabs-w` = the sliding mark (needs a script) |
| Table | `b-table`, with `data-grow` and `data-align` on cells |
| Separator | `<hr class="b-separator">`, `data-variant="dot"`, `data-orientation="vertical"`; a `<div class="b-separator">` holds a label |
| Tag | `b-tag`, `data-tone="warning"` |
| Tree | `b-tree` |

Each component's markup and states: [the docs](https://theodorejordan.github.io/BeastUI/).

For Preact, [`@beastui/preact`](https://www.npmjs.com/package/@beastui/preact) adds the behaviour on top of these classes.

MIT
