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

test('the demo theme choice works from the keyboard and is remembered, with the mode', async ({ page }) => {
  await open(page, '/components/button/', 'core', 'light');
  await hydrated(page, '[data-test-docs-bar-theme]');
  const button = page.locator('[data-test-docs-theme-button]');
  const theme = (name: string) => page.getByRole('group', { name: 'Demo theme' }).getByRole('radio', { name });
  await page.getByRole('radiogroup', { name: 'Mode' }).getByRole('radio', { name: 'Dark' }).check();
  // Enter opens the choices, Tab goes into them, the arrows pick.
  await button.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(theme('Core')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('[data-test-demo-stage]').first()).toHaveAttribute('data-theme', 'tool');
  // Picking a theme leaves the mode picked in the bar alone.
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await page.reload();
  await expect(page.locator('[data-test-demo-stage]').first()).toHaveAttribute('data-theme', 'tool');
  // After the reload, and on another component page, the choices start on the saved one.
  await hydrated(page, '[data-test-docs-bar-theme]');
  await button.click();
  await expect(theme('tool')).toBeChecked();
  await page.goto('/components/switch/');
  await hydrated(page, '[data-test-docs-bar-theme]');
  await button.click();
  await expect(theme('tool')).toBeChecked();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
});
