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
  await expect(page.getByRole('navigation', { name: 'Docs' }).getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page');
});
