import { expect, test } from '@playwright/test';
import { hydrated, open } from './themes';

test('the home mosaic follows the demo theme picked in the bar', async ({ page }) => {
  await open(page, '/', 'core', 'light');
  await hydrated(page, '[data-test-docs-bar-theme]');
  const tiles = page.locator('[data-test-home-mosaic] [data-test-home-tile]');
  // Core is the frame's own theme: a tile in core carries none.
  await expect(tiles.first()).not.toHaveAttribute('data-theme');
  await page.getByRole('combobox', { name: 'Demo theme' }).selectOption('playful');
  for (const tile of await tiles.all()) await expect(tile).toHaveAttribute('data-theme', 'playful');
  // The saved theme is on the tiles before the islands run, after a reload too.
  await page.reload();
  await expect(tiles.last()).toHaveAttribute('data-theme', 'playful');
});

test('the install command is copied and a tooltip says so', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, '/', 'core', 'light');
  const copy = page.locator('[data-test-copy-button]');
  await copy.click();
  await expect(page.locator('[data-test-copy-tooltip]')).toBeVisible();
  await expect(page.locator('[data-test-copy-tooltip]')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('npm install @beastui/css');
});
