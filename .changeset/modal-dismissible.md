---
"@beastui/preact": minor
---

Modal and drawer: `dismissible={false}` for a blocking state. No close button in `ModalHeader`, Escape and a click on the backdrop do nothing, and `onClose` becomes optional: only the app closes it, by setting `open` to false. When Chrome closes it anyway (Escape before any user activation gives no `cancel` to refuse), it opens again at once.
