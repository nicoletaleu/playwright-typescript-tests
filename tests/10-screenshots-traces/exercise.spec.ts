/**
 * Lesson 10 - exercises. Page: /charts
 * Change test.fixme( to test( when you start.
 */
import { expect, test } from '../../fixtures/site';

test.fixme('exercise 1: see a visual diff', async ({ page }) => {
  // On /charts, WITHOUT clicking "Show savings", assert the chart against
  // the baseline "chart-with-savings.png" (mask #updated). Run it, open the
  // HTML report (npm run report) and look at Expected / Actual / Diff.
  // Write in this comment what the diff image highlighted. Then add the click
  // so the test passes.
  void page;
  void expect;
});

test.fixme('exercise 2: forget the mask', async ({ page }) => {
  // Assert the chart against "chart.png" with NO mask. Run it twice, a
  // second apart. Write in this comment why it fails and which pixels differ.
  // Then fix it two ways: with mask, and with maxDiffPixels - and write
  // which one you would keep and why.
  void page;
});

test.fixme('exercise 3: attach evidence', async ({ page }, testInfo) => {
  // Click "Show savings", take a screenshot of only the chart, and attach it
  // to the report as "chart after savings". Also attach the text of the
  // toggle button as a text/plain attachment. Check both in the report.
  void page;
  void testInfo;
});

test.fixme('exercise 4: a failure with a trace', async ({ page }) => {
  // Assert that the report contains "spent": 9999 (it does not), with
  // { timeout: 1000 }. Run it, then open the trace the config kept:
  //   npx playwright show-trace test-results/<this test>/trace.zip
  // Write in this comment what the Trace Viewer showed for the failing
  // assertion (the DOM snapshot, the call log). Then fix the expected value.
  void page;
});

test.fixme('exercise 5: steps in the report', async ({ page }) => {
  // Rewrite exercise 3 with three test.step blocks: "open the chart",
  // "show savings", "attach evidence". Run it and check that the HTML report
  // groups the actions under those headings.
  void page;
});
