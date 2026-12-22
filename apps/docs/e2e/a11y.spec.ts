// axe on every page, in every theme and mode: WCAG 2.1 A and AA rules (decision 0009).
// axe finds part of WCAG only; keyboard.spec.ts and manual checks cover more.
import { expect, test } from '@playwright/test';
import { MODES, PAGES, THEMES, expectNoViolations, hydrated, open } from './themes';

for (const path of PAGES) {
  for (const theme of THEMES) {
    for (const mode of MODES) {
      test(`axe: ${path} in ${theme}, ${mode}`, async ({ page }) => {
        await open(page, path, theme, mode);
        await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
        await expectNoViolations(page);
      });
    }
  }
}

// The pages above are checked with their modals closed. Open ones live in the top layer, on
// their own ground: check them open too.
const OPEN = [
  { path: '/components/modal/', button: /^Rename/ },
  { path: '/components/drawer/', button: 'Details' },
] as const;

for (const { path, button } of OPEN) {
  for (const theme of THEMES) {
    for (const mode of MODES) {
      test(`axe: ${path} open, in ${theme}, ${mode}`, async ({ page }) => {
        await open(page, path, theme, mode);
        const trigger = page.getByRole('button', { name: button });
        await hydrated(page, trigger);
        await trigger.click();
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await expectNoViolations(page, 'dialog[open]');
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
        await expect(page.getByRole('button', { name: button })).toBeFocused();
      });
    }
  }
}

// The veil open: its card sits on a washed, blurred list, a ground of its own.
for (const theme of THEMES) {
  for (const mode of MODES) {
    test(`axe: /components/veil/ busy, in ${theme}, ${mode}`, async ({ page }) => {
      await open(page, '/components/veil/', theme, mode);
      const start = page.getByRole('button', { name: 'Export folder' });
      await hydrated(page, start);
      await start.click();
      const card = page.locator('.b-veil-card');
      await expect(card).toBeVisible();
      await expect(page.locator('.b-veil')).toHaveCSS('opacity', '1');
      await expectNoViolations(page, '.b-veil-region');
      // The button outside the region stays usable, and the focus stays on it.
      await expect(page.getByRole('button', { name: 'Cancel export' })).toBeFocused();
      await page.getByRole('button', { name: 'Cancel export' }).click();
      await expect(card).toBeHidden();
    });
  }
}

// A tooltip open: an ink box on the page, in every theme and mode.
for (const theme of THEMES) {
  for (const mode of MODES) {
    test(`axe: /components/tooltip/ open, in ${theme}, ${mode}`, async ({ page }) => {
      await open(page, '/components/tooltip/', theme, mode);
      const button = page.getByRole('button', { name: 'Download' });
      await hydrated(page, button);
      await button.focus();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Shift+Tab');
      const tip = page.getByRole('tooltip', { name: 'Download' });
      await expect(tip).toBeVisible();
      await expect(tip).toHaveCSS('opacity', '1');
      await expectNoViolations(page, '[data-test-demo]', '.b-tooltip');
      await page.keyboard.press('Escape');
      await expect(tip).toBeHidden();
    });
  }
}

// A menu, a multi-select's list and a popover open, in every theme and mode.
for (const theme of THEMES) {
  for (const mode of MODES) {
    test(`axe: /components/menu/ open, in ${theme}, ${mode}`, async ({ page }) => {
      await open(page, '/components/menu/', theme, mode);
      const trigger = page.getByRole('button', { name: 'Actions' });
      await hydrated(page, trigger);
      await trigger.focus();
      await page.keyboard.press('ArrowDown');
      const menu = page.getByRole('menu');
      await expect(menu).toBeVisible();
      await expect(menu).toHaveCSS('opacity', '1');
      await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
      await expectNoViolations(page, '[data-test-demo]', '.b-menu');
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
      await expect(page.getByRole('button', { name: 'Actions' })).toBeFocused();
    });

    test(`axe: /components/multi-select/ open, in ${theme}, ${mode}`, async ({ page }) => {
      await open(page, '/components/multi-select/', theme, mode);
      const box = page.getByRole('button', { name: /^Export as/ });
      await hydrated(page, box);
      await box.focus();
      await page.keyboard.press('ArrowDown');
      const list = page.getByRole('listbox', { name: 'Export as' });
      await expect(list).toBeVisible();
      await expect(list).toHaveCSS('opacity', '1');
      await expect(page.getByRole('option', { name: 'PDF' })).toBeFocused();
      await expectNoViolations(page, '[data-test-demo]', '.b-listbox');
      await page.keyboard.press('Escape');
      await expect(list).toBeHidden();
      await expect(box).toBeFocused();
    });

    test(`axe: /components/popover/ open, in ${theme}, ${mode}`, async ({ page }) => {
      await open(page, '/components/popover/', theme, mode);
      const trigger = page.getByRole('button', { name: 'Filter' });
      await hydrated(page, trigger);
      await trigger.click();
      const box = page.getByRole('dialog', { name: 'Filter files' });
      await expect(box).toBeVisible();
      await expect(box).toHaveCSS('opacity', '1');
      await expectNoViolations(page, '[data-test-demo]', '.b-popover');
      await page.keyboard.press('Escape');
      await expect(box).toBeHidden();
    });
  }
}

// Notifications open, one of each kind, in their corner of the top layer.
for (const theme of THEMES) {
  for (const mode of MODES) {
    test(`axe: /components/notification/ open, in ${theme}, ${mode}`, async ({ page }) => {
      await open(page, '/components/notification/', theme, mode);
      await hydrated(page, 'button:text("Copy link")');
      for (const name of ['Copy link', 'Delete file', 'Fill storage', 'Upload a large file']) {
        await page.getByRole('button', { name }).click();
      }
      const region = page.locator('.b-notifications');
      await expect(region.locator('.b-notification')).toHaveCount(4);
      await expect(region.locator('.b-notification').last()).toHaveCSS('opacity', '1');
      // The theme picked for the demos reaches the region too.
      if (theme !== 'core') await expect(region).toHaveAttribute('data-theme', theme);
      await expectNoViolations(page, '.b-notifications');
      // F8 reaches them; Tab goes through their buttons.
      await page.keyboard.press('F8');
      await expect(region.locator('.b-notifications-list')).toBeFocused();
    });
  }
}
