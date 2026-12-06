/**
 * Lesson 10 - screenshots, video, Trace Viewer, and the report.
 *
 * Three different jobs that all produce pictures:
 * - evidence: `page.screenshot()` / `locator.screenshot()` saved and
 *   attached to the report, so a reader sees what the test saw;
 * - a check: `await expect(locator).toHaveScreenshot('name.png')` compares
 *   with a stored baseline and fails on a difference (visual regression);
 * - debugging: video and the trace, switched on in the config or per file
 *   (video-trace.spec.ts), attached by Playwright itself when the test ends.
 *
 * The config keeps a trace and a screenshot of every FAILED test
 * (`trace: 'retain-on-failure'`, `screenshot: 'only-on-failure'`), so a red
 * CI run is opened with `npx playwright show-trace`, not re-run.
 *
 * Page: /charts.  Run only this lesson:  npx playwright test tests/10-screenshots-traces
 * Rewrite the baselines after an intended change:  ... --update-snapshots
 */
import { expect, test } from '../../fixtures/site';

test.beforeEach(async ({ page }) => {
  await page.goto('/charts');
});

test.describe('screenshots as evidence', () => {
  test('attach a screenshot of the page to the report', async ({ page }, testInfo) => {
    // A buffer, not a file: attach it directly. The HTML report shows it
    // under the test, in CI too, because the report is uploaded as an artifact.
    const shot = await page.screenshot({ fullPage: true });
    await testInfo.attach('charts page', { body: shot, contentType: 'image/png' });
    expect(shot.length).toBeGreaterThan(1000);
  });

  test('one element, saved to this test\'s own output folder', async ({ page }, testInfo) => {
    // outputPath is test-results/<this test>/, emptied on every run, so
    // parallel tests never overwrite each other's files.
    const file = testInfo.outputPath('chart.png');
    await page.getByRole('img', { name: 'Monthly spending chart' }).screenshot({ path: file });
    await testInfo.attach('chart', { path: file });
  });

  test('anything can be attached: here, the data behind the page', async ({ page }, testInfo) => {
    await page.getByRole('button', { name: 'Generate report' }).click();
    const report = page.getByLabel('Report');
    await expect(report).toContainText('"month": "Apr"');

    // Text and JSON attachments show inline in the report.
    await testInfo.attach('report.json', {
      body: (await report.textContent()) ?? '',
      contentType: 'application/json',
    });
  });
});

test.describe('screenshots as a check', () => {
  test('the chart matches its baseline, with the clock masked', async ({ page }) => {
    const chart = page.getByRole('img', { name: 'Monthly spending chart' });
    // "updated 14:03:27" differs on every run. mask paints over it with a
    // solid box before comparing, so it cannot fail the test.
    await expect(chart).toHaveScreenshot('chart.png', {
      mask: [page.locator('#updated')],
    });
  });

  test('a visible change is a different picture', async ({ page }) => {
    await page.getByRole('button', { name: 'Show savings' }).click();
    // A second baseline for the second state. Without the click this
    // assertion fails, and the report shows expected / actual / diff.
    await expect(page.getByRole('img', { name: 'Monthly spending chart' })).toHaveScreenshot('chart-with-savings.png', {
      mask: [page.locator('#updated')],
    });
  });
});
