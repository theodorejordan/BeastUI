---
"@beastui/tokens": minor
"@beastui/css": minor
"@beastui/preact": minor
---

Modal and drawer: one inset everywhere, and parts to compose.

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
