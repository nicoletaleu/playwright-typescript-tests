/**
 * Lesson 10 - video and the trace, switched on for this file only.
 *
 * Why a file of its own: `test.use({ trace })` and `test.use({ video })`
 * change how the browser context is created, so Playwright needs a fresh
 * worker for them. Inside a describe it refuses:
 *   Cannot use({ trace }) in a describe group, because it forces a new worker.
 * At the top of a file it is allowed - the whole file runs in such a worker.
 *
 * Recording every test slows the suite and fills the disk; the config keeps
 * only what failed (`trace: 'retain-on-failure'`). 'on' here is for the lesson.
 *
 * Page: /charts.
 */
import { expect, test } from '../../fixtures/site';

test.use({ video: 'on', trace: 'on' });

test.beforeEach(async ({ page }) => {
  await page.goto('/charts');
});

test('the page is recorded; the file is attached when the test ends', async ({ page }) => {
  await page.getByRole('button', { name: 'Show savings' }).click();
  await expect(page.getByRole('button', { name: 'Hide savings' })).toBeVisible();
  // The video exists from the start, but is written out only when the
  // context closes - after this test body. Its path is already known.
  expect(page.video()).not.toBeNull();
  expect(await page.video()?.path()).toMatch(/\.webm$/);
});

test('test.step names the parts of the trace and the report', async ({ page }) => {
  // Each step is a heading in the HTML report and in the Trace Viewer's
  // action list, with the actions inside it. Open this test's trace with:
  //   npx playwright show-trace test-results/<this test>/trace.zip
  await test.step('show the savings bar', async () => {
    await page.getByRole('button', { name: 'Show savings' }).click();
    await expect(page.locator('#savings')).toBeVisible();
  });
  await test.step('generate the report', async () => {
    await page.getByRole('button', { name: 'Generate report' }).click();
    await expect(page.getByLabel('Report')).toContainText('"spent": 1200');
  });
});
