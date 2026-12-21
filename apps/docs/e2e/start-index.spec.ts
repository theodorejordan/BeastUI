import { expect, test } from '@playwright/test';
import { open } from './themes';

test('the Docs tab leads to the Start page, which links its four pages', async ({ page }) => {
  await open(page, '/components/', 'core', 'light');
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Docs' }).click();
  await expect(page).toHaveURL(/\/start\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Start' })).toBeVisible();
  const cards = page.locator('[data-test-start-card]');
  await expect(cards).toHaveCount(4);
  for (const card of await cards.all()) await expect(card.getByRole('link')).toHaveAttribute('href', /\/start\/[a-z]+\/$/);
  // The menu's title is the page's own link, marked as the page open.
  await expect(page.getByRole('navigation', { name: 'Docs' }).getByRole('link', { name: 'Start', exact: true })).toHaveAttribute('aria-current', 'page');
});
