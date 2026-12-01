---
'@beastui/css': patch
'@beastui/preact': patch
---

Dropzone: a place to drop files, with a button that opens the file picker. CSS `.b-dropzone` and its parts (`__media`, `__title`, `__description`, `__actions`, `__status`, `__input`), states `data-dragging`, `data-reject`, `data-invalid`, `data-disabled`; `.b-dropzone-target` turns any region into a drop target. Preact `<Dropzone>` and `useFileDrop()`: files only, no flicker over children, `accept` checked on drop, `multiple` / `maxFiles` / `maxSize` / `validate`, every refusal with its reason, the window refuses drops beside the target, `name` posts with a native form.
