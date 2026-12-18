import { expect, test } from '@playwright/test';
import { hydrated, open } from './themes';

// The examples added to the tooltip, popover, drawer and veil pages.

test('tooltip side="bottom": opens under the toolbar button', async ({ page }) => {
  await open(page, '/components/tooltip/', 'core', 'light');
  await hydrated(page, '[aria-label="Copy"]');
  const button = page.getByRole('button', { name: 'Copy' });
  await button.hover();
  const tip = page.getByRole('tooltip', { name: 'Copy' });
  await expect(tip).toBeVisible();
  expect((await tip.boundingBox())!.y).toBeGreaterThan((await button.boundingBox())!.y);
});

test('tooltip description: the button keeps its name and gains a description', async ({ page }) => {
  await open(page, '/components/tooltip/', 'core', 'light');
  await hydrated(page, 'button:has-text("Archive")');
  const button = page.getByRole('button', { name: 'Archive' });
  await button.focus();
  await expect(page.getByRole('tooltip', { name: 'Moves it out of the inbox' })).toBeVisible();
  await expect(button).toHaveAccessibleDescription('Moves it out of the inbox');
});

test('popover align="end": the box ends where the button ends', async ({ page }) => {
  await open(page, '/components/popover/', 'core', 'light');
  await hydrated(page, 'button:has-text("Share")');
  const button = page.getByRole('button', { name: 'Share' });
  await button.click();
  const box = page.getByRole('dialog', { name: 'Share file' });
  await expect(box).toBeVisible();
  const a = (await button.boundingBox())!;
  // Placed after it opens: poll until it has moved from its first spot.
  await expect
    .poll(async () => {
      const b = (await box.boundingBox())!;
      return Math.abs(a.x + a.width - (b.x + b.width));
    })
    .toBeLessThanOrEqual(1);
});

test('popover behind a count: the +3 button lists the hidden names', async ({ page }) => {
  await open(page, '/components/popover/', 'core', 'light');
  await hydrated(page, '[aria-label="3 more tags"]');
  await page.getByRole('button', { name: '3 more tags' }).click();
  const box = page.getByRole('dialog', { name: 'More tags' });
  await expect(box.getByRole('listitem')).toHaveText(['Legal', 'Photos', 'Drafts']);
});

test('drawer side="start": opens on the start edge and closes with Escape', async ({ page }) => {
  await open(page, '/components/drawer/', 'core', 'light');
  await hydrated(page, 'button:has-text("Menu")');
  await page.getByRole('button', { name: 'Menu' }).click();
  const drawer = page.getByRole('dialog', { name: 'Files' });
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveAttribute('data-side', 'start');
  expect((await drawer.boundingBox())!.x).toBeLessThan(5);
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
});

test('veil unknown length: a title and no progress bar, then it goes', async ({ page }) => {
  await open(page, '/components/veil/', 'core', 'light');
  await hydrated(page, 'button:has-text("Sync")');
  await page.getByRole('button', { name: 'Sync' }).click();
  const card = page.getByRole('paragraph').filter({ hasText: 'Syncing the list…' });
  await expect(card).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await expect(card).toBeHidden({ timeout: 6000 });
});
