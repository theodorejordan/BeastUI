import { expect, test } from '@playwright/test';
import { hydrated, open } from './themes';

test('disabled buttons leave the tab order; pending ones stay in it', async ({ page }) => {
  await open(page, '/components/button/', 'core', 'light');
  const stage = page.locator('[data-test-demo-stage]', { has: page.locator('[data-pending]') });
  const buttons = stage.getByRole('button');
  await buttons.nth(0).evaluate((b) => (b.closest('[data-test-demo]') as HTMLElement).scrollIntoView());
  // Start from the demo's picked tab, the stop just before its preview, then Tab through it.
  await page
    .locator('[data-test-demo]', { has: page.locator('[data-pending]') })
    .first()
    .locator('[data-test-demo-tab][aria-selected="true"]')
    .focus();
  await page.keyboard.press('Tab');
  await expect(buttons.nth(2)).toBeFocused(); // the first pending one: the two disabled are skipped
  await page.keyboard.press('Tab');
  await expect(buttons.nth(3)).toBeFocused();
});

test('pending: Enter starts the save, further presses are refused, focus stays', async ({ page }) => {
  await open(page, '/components/button/', 'core', 'light');
  const save = page.locator('astro-island').getByRole('button', { name: 'Save' }).last();
  await hydrated(page, '[aria-live]');
  await save.focus();
  await page.keyboard.press('Enter');
  await expect(save).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await expect(save).toBeFocused();
  await expect(page.getByText('Saved once.')).toBeVisible({ timeout: 5000 });
  await expect(save).not.toHaveAttribute('aria-disabled');
});

test('the demo theme select works from the keyboard and is remembered', async ({ page }) => {
  await open(page, '/components/button/', 'core', 'light');
  await hydrated(page, '[data-test-docs-bar-theme]');
  const theme = page.getByRole('combobox', { name: 'Demo theme' });
  await theme.focus();
  await theme.selectOption('tool');
  await expect(page.locator('[data-test-demo-stage]').first()).toHaveAttribute('data-theme', 'tool');
  await page.reload();
  await expect(page.locator('[data-test-demo-stage]').first()).toHaveAttribute('data-theme', 'tool');
  // After the reload the select starts on the saved choice.
  await hydrated(page, '[data-test-docs-bar-theme]');
  await expect(theme).toHaveValue('tool');
});

test('the mode switch and the demo theme select are in the bar on every page', async ({ page }) => {
  for (const path of ['/', '/start/installation/', '/components/button/']) {
    await open(page, path, 'core', 'light');
    await hydrated(page, '[data-test-docs-bar-theme]');
    await expect(page.getByRole('radiogroup', { name: 'Mode' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Demo theme' })).toBeVisible();
  }
});

test('the saved theme is already selected when another component page opens', async ({ page }) => {
  await open(page, '/components/button/', 'tool', 'light');
  await page.goto('/components/switch/');
  await hydrated(page, '[data-test-docs-bar-theme]');
  await expect(page.getByRole('combobox', { name: 'Demo theme' })).toHaveValue('tool');
});

test('changing the demo theme keeps the mode picked in the bar', async ({ page }) => {
  await open(page, '/components/button/', 'core', 'light');
  await hydrated(page, '[data-test-docs-bar-theme]');
  await page.getByRole('radiogroup', { name: 'Mode' }).getByRole('radio', { name: 'Dark' }).check();
  await page.getByRole('combobox', { name: 'Demo theme' }).selectOption('tool');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
});
