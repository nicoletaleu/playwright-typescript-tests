/**
 * Lesson 12 - exercises. Pages: /login, /secure
 * Change test.fixme( to test( when you start.
 */
import { expect, test } from '../../fixtures/site';

test.fixme('exercise 1: log in once per test with beforeEach', async ({ page }) => {
  // Move this body into a describe with a beforeEach that logs in as
  // tomsmith / SuperSecretPassword! (use the LoginPage page object). Then
  // write two tests in it: one checks the Secure Area heading, one logs out
  // and checks the flash message. Neither test body should log in.
  void page;
  void expect;
});

test.fixme('exercise 2: hook order with a failing test', async ({ page }) => {
  // In a describe, add an afterEach that pushes 'afterEach' to a
  // module-level array, and a test that fails on purpose (wrap it in
  // test.fail()). Show, in a second test, that afterEach still ran after the
  // failing one. Write in this comment why that matters for cleanup.
  // Hint: the two tests must run in the same worker - look up
  // test.describe.configure({ mode: 'serial' }) (lesson 13 explains it).
  void page;
});

test.fixme('exercise 3: fail turns red when the bug is fixed', async ({ page }) => {
  // Write a test.fail() test that asserts something FALSE about /login (for
  // example, a heading that does not exist). Run it: green. Now make the
  // assertion true. Run it again and paste the error message Playwright
  // prints into this comment. Then remove test.fail and keep the test.
  void page;
});

test.fixme('exercise 4: run by tag', async ({ page }) => {
  // Give this test the tags @exercise and @smoke. Find the one --grep
  // command that runs ONLY the tests tagged both @smoke and @login in this
  // lesson, and the one that runs every @smoke test EXCEPT those in this
  // lesson's folder. Write both commands in this comment.
  void page;
});

test.fixme('exercise 5: skip with a reason from the environment', async ({ page }) => {
  // Skip this test unless the environment variable RUN_SLOW is set, with a
  // reason that says how to enable it (lesson 11's FLAKY_DEMO is the model).
  // When it runs, mark it test.slow() and assert testInfo.timeout is 90000.
  // Write in this comment where the skip reason appears in the HTML report.
  void page;
});
