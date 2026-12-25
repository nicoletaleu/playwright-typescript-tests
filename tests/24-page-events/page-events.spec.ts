/**
 * Lesson 24 - page events: console errors, uncaught exceptions, downloads,
 * an overlay that gets in the way, and code that runs before the page does.
 *
 * Page: /events. Run only this lesson:  npx playwright test tests/24-page-events
 */
import { readFile } from 'node:fs/promises';
import { expect, test } from '../../fixtures/site';

test('console.error: the page looks fine and is not', async ({ page }) => {
  const errors: string[] = [];
  // Listen before the action; events are not stored for later.
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/events');
  await page.getByRole('button', { name: 'Log an error' }).click();
  await expect.poll(() => errors).toContain('Payment service unreachable');
});

test('pageerror: an uncaught exception', async ({ page }) => {
  await page.goto('/events');
  const crash = page.waitForEvent('pageerror');
  await page.getByRole('button', { name: 'Throw' }).click();
  expect((await crash).message).toContain('null');
});

test('download: read the file, not only its name', async ({ page }) => {
  await page.goto('/events');
  const started = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await started;
  expect(download.suggestedFilename()).toBe('transactions.csv');
  expect(await readFile(await download.path(), 'utf8')).toBe('id,amount\n1,25\n');
});

test('addLocatorHandler: close an overlay whenever it appears', async ({ page }) => {
  await page.goto('/events');
  const banner = page.getByRole('dialog', { name: 'Offer' });
  let closed = 0;
  await page.addLocatorHandler(banner, async () => {
    closed += 1;
    await banner.getByRole('button', { name: 'No thanks' }).click();
  });
  await page.getByRole('button', { name: 'Show offer' }).click();
  // The handler runs before the next action or web-first assertion.
  await page.getByRole('button', { name: 'Log an error' }).click();
  await expect(banner).toBeHidden();
  expect(closed).toBe(1);
});

test('addInitScript: state that exists before the first script', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.goto('/events');
  await expect(page.getByRole('status')).toHaveText('Theme: dark');
});
