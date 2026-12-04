/**
 * Lesson 09 - exercises. Page: /assertions
 * Change test.fixme( to test( when you start.
 */
import { expect, test } from '../../fixtures/site';

test.fixme('exercise 1: break it, then fix it', async ({ page }) => {
  // On /assertions, click "Load price", then write
  //   expect(await page.getByLabel('Price').textContent()).toBe('149.00 RON');
  // Run it and write the failure in this comment. Then replace it with the
  // web-first assertion and explain in one line why that one passes.
  void page;
  void expect;
});

test.fixme('exercise 2: soft assertions that fail', async ({ page }) => {
  // On /assertions, soft-assert the profile card with TWO deliberately wrong
  // values (say plan "Basic" and country "Spain"). Run it: write in this
  // comment how many errors the report shows and whether the lines after
  // them ran. Then put the right values back so the test passes.
  void page;
});

test.fixme('exercise 3: poll with a custom message', async ({ page }) => {
  // Click "Send 3 notifications" and use expect.poll to wait until
  // window.sentNotifications equals the three texts in order (toEqual, not
  // only the length). Give it a message, then break the expected list on
  // purpose once and see where the message appears in the failure.
  void page;
});

test.fixme('exercise 4: toPass and its limits', async ({ page }) => {
  // Refresh the order until it is "Processing" with toPass. Then:
  // a) set toPass({ timeout: 200 }) and write in this comment why it fails;
  // b) remove the { timeout } of the inner expect and write how long one
  //    failing attempt now takes, and why that matters.
  void page;
});

test.fixme('exercise 5: record a test with Codegen', async ({ page }) => {
  // The site only runs while a test runs, so record from inside one: keep
  // the page.pause() below and run
  //   npx playwright test tests/09-assertions-codegen/exercise.spec.ts --headed -g "exercise 5"
  // The Inspector opens; press Record, click "Send 3 notifications", then
  // assert the last notification with the toolbar's "assert text".
  // Paste the recording here as a comment, delete page.pause(), and write
  // the cleaned version as this test's body.
  await page.pause();
});
