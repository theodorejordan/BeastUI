import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { hydrated, open } from './themes';

const PAGES_DIR = new URL('../src/pages/components/', import.meta.url);
const pageCount = readdirSync(PAGES_DIR).filter((f) => f.endsWith('.mdx')).length;

test('the index has one card per component page, each a link to its page', async ({ page }) => {
  await open(page, '/components/', 'core', 'light');
  const cards = page.locator('[data-test-components-card]');
  await expect(cards).toHaveCount(pageCount);
  for (const card of await cards.all()) {
    await expect(card.getByRole('link')).toHaveAttribute('href', /\/components\/[a-z-]+\/$/);
  }
});

test('the stills follow the demo theme picked in the bar', async ({ page }) => {
  await open(page, '/components/', 'core', 'light');
  await hydrated(page, '[data-test-docs-bar-theme]');
  const stills = page.locator('[data-test-components-stage]');
  await expect(stills.first()).not.toHaveAttribute('data-theme');
  await page.getByRole('combobox', { name: 'Demo theme' }).selectOption('playful');
  for (const still of await stills.all()) await expect(still).toHaveAttribute('data-theme', 'playful');
  await page.reload();
  await expect(stills.last()).toHaveAttribute('data-theme', 'playful');
});

test('a still is inert: nothing in it takes the focus', async ({ page }) => {
  await open(page, '/components/', 'core', 'light');
  for (const still of await page.locator('[data-test-components-stage]').all()) await expect(still).toHaveAttribute('inert');
});

test('the Components tab and the home link lead to the index', async ({ page }) => {
  await open(page, '/', 'core', 'light');
  await page.getByRole('link', { name: 'Browse components' }).click();
  await expect(page).toHaveURL(/\/components\/$/);
  await expect(page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Components' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('navigation', { name: 'Docs' }).getByRole('link', { name: 'Components' })).toHaveAttribute('aria-current', 'page');
});

// A family's chapter in the menu is a link to its own page, which holds only its components.
const FAMILIES = ['Forms', 'Actions', 'Overlays', 'Feedback', 'Data display'];
for (const family of FAMILIES) {
  test(`the ${family} chapter leads to a page with only its components`, async ({ page }) => {
    await open(page, '/components/', 'core', 'light');
    const expected = await page.locator(`[data-test-components-family="${family}"] [data-test-components-card]`).count();
    await page.getByRole('navigation', { name: 'Docs' }).getByRole('link', { name: family, exact: true }).click();
    await expect(page).toHaveURL(/\/components\/[a-z-]+\/$/);
    await expect(page.getByRole('heading', { level: 1, name: family })).toBeVisible();
    await expect(page.locator('[data-test-components-family]')).toHaveCount(1);
    await expect(page.locator('[data-test-components-card]')).toHaveCount(expected);
    await expect(page.getByRole('navigation', { name: 'Docs' }).getByRole('link', { name: family, exact: true })).toHaveAttribute('aria-current', 'page');
  });
}

test('no family page takes the address of a component page', () => {
  const slugs = new Set(readdirSync(PAGES_DIR).filter((f) => f.endsWith('.mdx')).map((f) => f.replace(/\.mdx$/, '')));
  for (const family of FAMILIES) expect(slugs.has(family.toLowerCase().replace(/\s+/g, '-'))).toBe(false);
});
