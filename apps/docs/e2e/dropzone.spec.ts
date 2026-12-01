// A real drop in the browser: files reach the dropzone through the drag events, are sorted, and
// the status line says what happened.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { hydrated } from './themes';

type FakeFile = { name: string; type: string };

/** Builds a DataTransfer holding files in the page, then fires enter, over and drop. */
async function drop(page: Page, target: Locator, files: FakeFile[]): Promise<void> {
  const data = await page.evaluateHandle((list) => {
    const transfer = new DataTransfer();
    for (const f of list) transfer.items.add(new File(['x'], f.name, { type: f.type }));
    return transfer;
  }, files);
  for (const type of ['dragenter', 'dragover', 'drop']) await target.dispatchEvent(type, { dataTransfer: data });
}

test.beforeEach(async ({ page }) => {
  await page.goto('/components/dropzone/');
  await hydrated(page, '.b-dropzone');
});

test('takes a file, refuses another with its reason', async ({ page }) => {
  const box = page.locator('.docs-demo').first().locator('.b-dropzone');
  const status = box.getByRole('status');
  await drop(page, box, [{ name: 'Budget 2027.xlsx', type: 'application/vnd.ms-excel' }]);
  await expect(status).toHaveText('Budget 2027.xlsx isn’t a PDF or an image.');
  await expect(box).toHaveAttribute('data-invalid', '');
  await drop(page, box, [{ name: 'Contract.pdf', type: 'application/pdf' }]);
  await expect(status).toHaveText('Contract.pdf added.');
  await expect(box).not.toHaveAttribute('data-invalid');
  await drop(page, box, [
    { name: 'a.pdf', type: 'application/pdf' },
    { name: 'b.pdf', type: 'application/pdf' },
  ]);
  await expect(status).toHaveText('Choose one file at a time.');
});

test('the button opens the picker, and a picked file is sorted the same way', async ({ page }) => {
  const box = page.locator('.docs-demo').first().locator('.b-dropzone');
  const chooser = page.waitForEvent('filechooser');
  await box.getByRole('button', { name: 'Choose file' }).press('Enter');
  await (await chooser).setFiles({ name: 'Scan.png', mimeType: 'image/png', buffer: Buffer.from('x') });
  await expect(box.getByRole('status')).toHaveText('Scan.png added.');
});

test('a region lights up only while files are held, and takes them', async ({ page }) => {
  const region = page.locator('.b-dropzone-target');
  await hydrated(page, '.b-dropzone-target');
  await expect(region).not.toHaveAttribute('data-dragging');
  await drop(page, region.locator('tbody td').first(), [{ name: 'Logo.svg', type: 'image/svg+xml' }]);
  await expect(region.getByRole('cell', { name: 'Logo.svg' })).toBeVisible();
  await expect(region).not.toHaveAttribute('data-dragging');
});
