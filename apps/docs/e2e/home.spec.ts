import { expect, test } from '@playwright/test';
import { hydrated, open } from './themes';

// The home's mosaic tiles and the index's stills are demos without code: both take the theme
// picked in the bar.
const STAGES = [
  { path: '/', name: 'the home mosaic', stage: '[data-test-home-mosaic] [data-test-home-tile]' },
  { path: '/components/', name: 'the components index stills', stage: '[data-test-components-stage]' },
];
for (const { path, name, stage } of STAGES) {
  test(`${name} follows the demo theme picked in the bar`, async ({ page }) => {
    await open(page, path, 'core', 'light');
    await hydrated(page, '[data-test-docs-bar-theme]');
    const stages = page.locator(stage);
    // Core is the frame's own theme: a stage in core carries none.
    await expect(stages.first()).not.toHaveAttribute('data-theme');
    await page.locator('[data-test-docs-theme-button]').click();
    await page.getByRole('radio', { name: 'Playful' }).check();
    for (const one of await stages.all()) await expect(one).toHaveAttribute('data-theme', 'playful');
    // The saved theme is on them before the islands run, after a reload too.
    await page.reload();
    await expect(stages.last()).toHaveAttribute('data-theme', 'playful');
  });
}

test('the install command is copied and a tooltip says so', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, '/', 'core', 'light');
  const copy = page.locator('[data-test-copy-button]');
  await copy.click();
  await expect(page.locator('[data-test-copy-tooltip]')).toBeVisible();
  await expect(page.locator('[data-test-copy-tooltip]')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('npm install @beastui/css');
});
