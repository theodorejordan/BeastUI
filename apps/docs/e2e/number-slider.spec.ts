// The number input and the slider on their docs pages, in a real browser.
import { expect, test } from '@playwright/test';
import { hydrated } from './themes';

test('the number input steps with + and keeps the focus in its box', async ({ page }) => {
  await page.goto('/components/number-input/');
  await hydrated(page, ':text("Upload limit")');
  const demo = page.locator('[data-test-demo]').first();
  const box = demo.getByRole('textbox', { name: 'Copies' });
  await demo.getByRole('button', { name: 'Increase' }).first().click();
  await expect(box).toHaveValue('3');
  await expect(box).toBeFocused();
  await page.keyboard.press('End');
  await expect(box).toHaveValue('20');
  await expect(demo.getByRole('button', { name: 'Increase' }).first()).toBeDisabled();
});

test('a click on the slider track moves the thumb and the fill', async ({ page }) => {
  await page.goto('/components/slider/');
  await hydrated(page, ':text("Preview volume")');
  const slider = page.getByRole('slider', { name: 'Image quality' }).first();
  const box = (await slider.boundingBox())!;
  await page.mouse.click(box.x + 8 + (box.width - 16) * 0.25, box.y + box.height / 2);
  await expect(slider).toHaveValue('25');
  await expect(slider).toHaveAttribute('aria-valuetext', '25%');
  await expect(slider).toHaveCSS('--b-slider-value', '0.25');
});

test('the plain HTML slider keeps its fill under the thumb', async ({ page }) => {
  await page.goto('/components/slider/');
  const slider = page.locator('#quality');
  await slider.focus();
  await page.keyboard.press('Home');
  await expect(slider).toHaveCSS('--b-slider-value', '0');
});
