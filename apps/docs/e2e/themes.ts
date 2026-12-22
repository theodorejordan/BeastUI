import { readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Locator, type Page } from '@playwright/test';

import { STORAGE_KEY } from '../src/data/themes';

export { THEMES } from '../src/data/themes';
export const MODES = ['light', 'dark'] as const;
const COMPONENTS_DIR = new URL('../src/pages/components/', import.meta.url);

// Read from the files, so a page added under src/pages/components can't escape axe and the
// structure check by being left out of a list. The other pages are few and named.
export const PAGES: string[] = [
  '/',
  '/about/',
  '/changelog/',
  '/components/',
  '/start/',
  '/start/installation/',
  '/start/theming/',
  '/start/tokens/',
  '/start/accessibility/',
  ...readdirSync(COMPONENTS_DIR)
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => `/components/${file.replace(/\.mdx$/, '')}/`)
    .sort(),
];

/** Opens a page in a theme and mode, the way the docs remember a visitor's choice. */
export async function open(page: Page, path: string, theme: string, mode: string): Promise<void> {
  // Only on a fresh visit: a reload must find what the page itself saved.
  await page.addInitScript(({ key, saved }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, saved);
  }, { key: STORAGE_KEY, saved: JSON.stringify({ theme, mode }) });
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
}

/** Waits until an island's JS is wired: Astro removes its ssr attribute once it has hydrated. */
export async function hydrated(page: Page, inside: string | Locator): Promise<void> {
  const island = page.locator('astro-island', { has: typeof inside === 'string' ? page.locator(inside) : inside });
  await island.scrollIntoViewIfNeeded(); // client:visible islands hydrate only once seen
  await expect(island).not.toHaveAttribute('ssr');
}

/** axe's WCAG 2.1 A and AA rules (decision 0009), on the page or on what the `include` selectors pick. */
export async function expectNoViolations(page: Page, ...include: string[]): Promise<void> {
  const axe = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
  for (const selector of include) axe.include(selector);
  const { violations } = await axe.analyze();
  const summary = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  expect(summary).toEqual([]);
}
