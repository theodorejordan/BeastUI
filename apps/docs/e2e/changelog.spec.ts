// The changelog page: the latest release open, a search on component names, the way in from the bar.
import { expect, test } from '@playwright/test';
import { changelog } from '../src/data/changelog';
import { hydrated } from './themes';

// The newest release is whatever the data says: adding one doesn't touch this spec. The versions
// named below are past ones, which no longer change.
const [latest, previous] = changelog.map((release) => release.version);

const version = (page: import('@playwright/test').Page, v: string) =>
  page.locator(`[data-test-changelog-version="${v}"]`);

test('the latest release is open and the others closed', async ({ page }) => {
  await page.goto('/changelog/');
  await expect(version(page, latest!)).toHaveAttribute('open', '');
  await expect(version(page, previous!)).not.toHaveAttribute('open');
  await expect(version(page, '0.0.1')).not.toHaveAttribute('open');
  await expect(page.locator('[data-test-changelog-summary]').first()).toHaveText(/^\d+ (breaking|features?|visuals?|fix(es)?)/);
});

test('the search keeps matching components, opens every release and recounts', async ({ page }) => {
  await page.goto('/changelog/');
  await hydrated(page, '[data-test-changelog-search]');
  const search = page.getByRole('searchbox', { name: 'Search by component' });
  await search.fill('MODAL');
  // Case doesn't matter; only the releases with a modal remain, all open.
  await expect(version(page, '0.2.0')).toHaveAttribute('open', '');
  await expect(version(page, '0.0.3')).toHaveAttribute('open', '');
  await expect(version(page, '0.1.7')).toHaveCount(0);
  // Modal sits under each kind it has: breaking, features, visuals; nothing else is left.
  const components = page.locator('[data-test-changelog-version="0.2.0"] [data-test-changelog-component]');
  await expect(components).toHaveCount(3);
  await expect(components.first()).toHaveAttribute('data-test-changelog-component', 'Modal');
  await expect(
    page.locator('[data-test-changelog-version="0.2.0"] [data-test-changelog-kind]'),
  ).toHaveCount(3);
  await expect(version(page, '0.2.0').locator('[data-test-changelog-summary]')).toHaveText('1 breaking · 2 features · 1 visual');
  // General counts as a name too.
  await search.fill('gen');
  await expect(version(page, '0.0.1')).toHaveAttribute('open', '');
});

test('nothing matches: an empty state says so; an empty field is the start again', async ({ page }) => {
  await page.goto('/changelog/');
  await hydrated(page, '[data-test-changelog-search]');
  const search = page.getByRole('searchbox', { name: 'Search by component' });
  await search.fill('xyz');
  await expect(page.locator('[data-test-changelog-status]')).toHaveText('No component matches "xyz"');
  await expect(page.locator('[data-test-changelog-version]')).toHaveCount(0);
  await search.fill('');
  await expect(version(page, latest!)).toHaveAttribute('open', '');
  await expect(version(page, previous!)).not.toHaveAttribute('open');
  await expect(page.locator('[data-test-changelog-status]')).toHaveText('');
});

test('the version button in the bar leads to the page', async ({ page }) => {
  await page.goto('/about/');
  await page.getByRole('link', { name: /changelog$/ }).first().click();
  await expect(page).toHaveURL(/\/changelog\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Changelog' })).toBeVisible();
});
