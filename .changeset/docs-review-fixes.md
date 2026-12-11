---
"@beastui/css": patch
"@beastui/preact": patch
---

Fixes from a review of the docs site.

- Tool theme: a choice keeps its case. The options of a select and a multi-select, the chosen value in their box, and the labels of checkboxes, radios and switches are the user's data, so the lowercase voice leaves them alone. The interface words around them (labels, hints, placeholders, buttons, menus, group names) stay lowercase. `keepCase`, never released, is gone.
- A group's name in a menu, a select or a multi-select is regular weight, not light: it read as a disabled option.
- Menu and list rows take an inline padding of at least their own radius, so in playful their content no longer sits under the curve.
- A disabled field fades its label, as a disabled radio group fades its legend. The hint and a slider's value stay readable.
- A number input shows the not-allowed cursor when it is disabled and on a step button at a bound.
- Slider: a grab cursor, grabbing while it moves; under a label row it sits the field's gap below the label, its whole height still the target.
