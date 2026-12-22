# @beastui/preact

BeastUI for Preact: thin components that add behaviour to [`@beastui/css`](https://www.npmjs.com/package/@beastui/css). No visual rule lives in JS.

> Pre-1.0: the API can still change between minor versions.

```sh
npm install @beastui/preact @beastui/css preact
```

## Use

Import the CSS once in your app (the components import none, so it never ships twice):

```css
@import '@beastui/css/beastui.css';
```

```tsx
import { Button } from '@beastui/preact';

<Button variant="primary" onClick={save}>Save</Button>
<Button pending>Saving</Button>
<Button iconOnly aria-label="Settings"><SettingsIcon /></Button>
```

- `variant`: `primary`, `secondary` (default), `quiet`, `link`; `tone="danger"` for an action that destroys or can't be undone.
- `pending`: an action is running. A spinner replaces the content, same width; the button keeps the focus and refuses clicks.
- `disabled`: the action is not available at all.
- `iconOnly`: a square button. TypeScript then requires an `aria-label`.

## Components

| Export | What it adds to the CSS |
|---|---|
| `Button` | `pending` and `iconOnly`, above |
| `Checkbox` | The `indeterminate` state, which has no HTML attribute |
| `Field`, `Input`, `Textarea`, `Select` | Label, hint and error wired to the control; `Select` takes `options` and a `placeholder` |
| `NumberInput` | A text box with a numeric keypad, − and + (held to repeat, out of the tab order), arrows/Shift/Page/Home/End, clamped on blur, the reader's decimal mark |
| `Slider` | A native range with its label row and written value (`format`, said as `aria-valuetext`), Shift/Page = ten steps |
| `MultiSelect` | Several values from a list: the select's box with "PDF, CSV +2", a listbox with check boxes (APG keys: arrows, Home/End, letters, Space), groups, Field wiring |
| `RadioGroup` | The fieldset, legend and one shared `name` from `options` |
| `Switch` | `role="switch"` on a native checkbox, controlled like `Checkbox` |
| `Separator` | The right element for a line, a dot or a labelled mark |
| `Progress` | The progressbar ARIA and the fill, from `value` and `max` |
| `Modal`, `Drawer` | `open` state to `showModal()`/`close()`, backdrop click, focus back to the opener |
| `Veil` | `busy` → `inert` + `aria-busy` on the region's content, a live title, focus caught and given back |
| `Alert` | The tone's icon, a named Dismiss button from `onDismiss`; `title`, `actions`, `role` passed through |
| `Notifications`, `notify()`, `dismiss()` | One region per app: live-region announcement (`status`, `alert` for danger), 5 s clock (any tone, `duration` to change) paused on hover, focus and hidden tab; moves into an open modal; F8 |
| `Dropzone`, `useFileDrop` | Drag state without flicker, files only; `accept` checked on drop; refusals with a reason (`count`, `type`, `size`, or `validate`'s); window guard against a drop beside the target; a real button opens the picker; `status` live line; `name` posts with a native form |
| `Tooltip` | hover delay, keyboard focus, Escape (not the modal around it), hoverable, placed and flipped in the top layer; `mode` = description or label |
| `Menu`, `MenuItem`, `MenuGroup`, `MenuSeparator` | the APG menu button keys (arrows, Home/End, letters), one highlight for pointer and keys, focus back to the button, placed and flipped in the top layer |
| `Popover` | any content in a non-modal box, placed and flipped; `open`/`onOpenChange` to close it from inside |
| `SegmentedControl` | One choice out of a few, with arrow keys |
| `Tabs`, `TabList`, `Tab`, `TabPanel` | APG tabs keyboard (one tab stop, arrows, Home/End, RTL), automatic or manual activation, tab ↔ panel ids, sliding mark, list scrolls to the selected tab, `keepMounted` panels |
| `SortHeader`, `useSort`, `useSelection`, `useDetail` | Sortable columns, row selection and detail rows for a `b-table` |
| `Tree` | Nested items that fold, from data |

Props and examples for each: [the docs](https://theodorejordan.github.io/BeastUI/).

MIT
