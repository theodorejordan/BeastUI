# How BeastUI started

BeastUI began as a question: what if the interface of two personal apps, written separately and slowly drifting apart, came from one system instead? The answer became a product of its own, with a public repo, versioned packages on npm and a docs site.

## The path

1. **Audit.** Inventory of the components, tokens and patterns of the two apps: what was duplicated, what had diverged, what was worth keeping.
2. **Research.** How the libraries people trust are built (Radix, shadcn/ui, Mantine, Zag, Linear's own interface): theming, tokens, native-first behaviour, accessibility, docs.
3. **Directions.** Four visual directions, built as a live preview and compared side by side. The winner is a synthesis: one grammar, plus layers that move only a few knobs.
4. **Architecture.** Three layers (tokens, CSS, Preact), a pnpm workspace, changesets, trusted publishing. Each choice is written down in [`decisions/`](decisions).
5. **Foundations.** The rules below, applied to every component before it ships.

The notes, the preview and the screenshots of that work were removed from the tree to keep the repo focused. They are still in the git history.

## The foundations

1. **One control height per density**, shared by every control. Small and large are one 8 px step away.
2. **One 4 px spacing grid.** Half steps only inside small controls.
3. **Proximity.** The space inside a group is smaller than the space around it, at every scale.
4. **Radius by size, nested corners computed.** An inner shape's radius is the outer radius minus the inset.
5. **Type sizes come with their line height**, on the 4 px grid.
6. **One 16 px glyph slot** for icons, checkboxes, radios and status marks, so columns line up.
7. **Three line widths**: hair, stroke, bold.
8. **Insets are measured from the outer visible edge** and held through nesting.
9. **The same states everywhere.** One focus ring, one selected treatment per family.
10. **Targets of 24 px or more**, or the WCAG 2.2 spacing exception.
11. **Running text never goes past 66 characters.**

## What stayed true

- **CSS first.** A component is plain CSS classes that work with no JavaScript. Preact only adds behaviour, keyboard support and ARIA.
- **Native elements first.** `<dialog>`, `<details>`, `<input type="range">`, popover: the platform does the work when it can.
- **Calm by default.** Outlined, paper and ink; colour is rare, so it means something.
- **Accessibility is checked, not promised.** AA contrast in every theme and mode, and axe on every docs page.
