// A demo's tabs (Preview, Preact, HTML) and the previous / next links at the foot of a
// component page, in a real browser.
import { expect, test } from '@playwright/test';

test('a demo opens on its preview, a click shows its code', async ({ page }) => {
  await page.goto('/components/button/');
  const demo = page.locator('[data-test-demo]').first();
  await expect(demo.locator('[data-test-demo-panel="preview"]')).toBeVisible();
  await expect(demo.locator('[data-test-demo-panel="preact"]')).toBeHidden();
  await demo.locator('[data-test-demo-tab="preact"]').click();
  await expect(demo.locator('[data-test-demo-tab="preact"]')).toHaveAttribute('aria-selected', 'true');
  await expect(demo.locator('[data-test-demo-panel="preact"]')).toContainText('<Button variant="primary">');
  await expect(demo.locator('[data-test-demo-panel="preview"]')).toBeHidden();
});

test('the arrow keys move between the tabs, one Tab stop for the list', async ({ page }) => {
  await page.goto('/components/button/');
  const demo = page.locator('[data-test-demo]').first();
  const preview = demo.locator('[data-test-demo-tab="preview"]');
  await preview.focus();
  await page.keyboard.press('ArrowRight');
  await expect(demo.locator('[data-test-demo-tab="preact"]')).toBeFocused();
  await page.keyboard.press('End');
  const html = demo.locator('[data-test-demo-tab="html"]');
  await expect(html).toBeFocused();
  await expect(demo.locator('[data-test-demo-panel="html"]')).toContainText('class="b-btn"');
  // Past the end, back to the start.
  await page.keyboard.press('ArrowRight');
  await expect(preview).toBeFocused();
  await expect(demo.locator('[data-test-demo-tab="preact"]')).toHaveAttribute('tabindex', '-1');
});

test('a demo gets only the tabs it has code for', async ({ page }) => {
  // "Files held over it": a state only a real drag reaches, so no Preact code.
  await page.goto('/components/dropzone/');
  const demo = page.locator('[data-test-demo]').nth(1);
  await expect(demo.locator('[data-test-demo-tab]')).toHaveCount(2);
  await expect(demo.locator('[data-test-demo-tab="preact"]')).toHaveCount(0);
});

test('a component page links to the components before and after it', async ({ page }) => {
  await page.goto('/components/menu/');
  await expect(page.locator('[data-test-pager-link="prev"]')).toHaveText(/Button/);
  await page.locator('[data-test-pager-link="next"]').click();
  await expect(page).toHaveURL(/\/components\/drawer\/$/);
});
