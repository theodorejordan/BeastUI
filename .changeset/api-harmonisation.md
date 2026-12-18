---
"@beastui/css": minor
"@beastui/preact": minor
---

One API vocabulary across the components. Breaking, so a minor while we are on 0.x. Migration, old name to new name:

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
