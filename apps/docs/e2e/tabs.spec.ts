// The tabs on the docs page, in a real browser: keys switch panels and the mark follows.
import { expect, test } from '@playwright/test';
import { hydrated } from './themes';

test.beforeEach(async ({ page }) => {
  await page.goto('/components/tabs/');
  await hydrated(page, '[aria-label="Project"]');
});

test('the arrow keys switch the panel and the mark follows', async ({ page }) => {
  const demo = page.locator('[data-test-demo]').first();
  const list = demo.getByRole('tablist', { name: 'Project' });
  await demo.getByRole('tab', { name: 'Files' }).focus();
  await page.keyboard.press('ArrowRight');
  const activity = demo.getByRole('tab', { name: 'Activity' });
  await expect(activity).toBeFocused();
  await expect(activity).toHaveAttribute('aria-selected', 'true');
  await expect(demo.getByRole('tabpanel', { name: 'Activity' })).toContainText('uploaded');
  await expect(demo.getByRole('tabpanel', { name: 'Files' })).toBeHidden();
  const x = await activity.evaluate((tab) => `${(tab as HTMLElement).offsetLeft}px`);
  await expect(list).toHaveCSS('--b-tabs-x', x);
  // The next Tab leaves the list for the panel.
  await page.keyboard.press('Tab');
  await expect(demo.getByRole('tabpanel', { name: 'Activity' })).toBeFocused();
});

test('a click picks a tab', async ({ page }) => {
  const demo = page.locator('[data-test-demo]').first();
  await demo.getByRole('tab', { name: 'Settings' }).click();
  await expect(demo.getByRole('tabpanel', { name: 'Settings' })).toContainText('Shared with 3 people');
});

test('in a narrow list, End scrolls the last tab into view', async ({ page }) => {
  await hydrated(page, '[aria-label="Year"]');
  const list = page.getByRole('tablist', { name: 'Year' });
  await list.getByRole('tab', { name: '2027' }).focus();
  await page.keyboard.press('End');
  await expect(list.getByRole('tab', { name: '2022' })).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => list.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});
