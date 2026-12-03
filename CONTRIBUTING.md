# Contributing

Issues and pull requests are welcome. BeastUI is pre-1.0, so open an issue before a large change.

## Set up

```sh
pnpm install
pnpm build        # tokens first: the CSS reads them
pnpm test         # unit tests, in a real browser
pnpm typecheck
pnpm dev:docs     # the docs, locally
```

Before opening a pull request, also run `pnpm --filter docs build && pnpm test:e2e` (axe and keyboard checks on every docs page, in each theme and mode).

## How a component is added

1. Check it against the foundations in [docs/genesis.md](docs/genesis.md): control heights, the 4 px grid, radius, line widths.
2. Write the CSS in `packages/css/src/components/`. A Preact component is added only if it has behaviour or ARIA to manage.
3. Add tests, then a docs page (the structure is checked by `apps/docs/e2e/structure.spec.ts`) and list it in `apps/docs/e2e/themes.ts` so axe covers it.
4. Run `pnpm changeset` and describe the change for users.

Decisions already made are in [docs/decisions](docs/decisions).
