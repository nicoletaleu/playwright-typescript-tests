/**
 * Lesson 11 - exercises. Page: /search
 * Change test.fixme( to test( when you start.
 */
import { expect, test } from '../../fixtures/site';

test.fixme('exercise 1: the naive test, under load', async ({ page }) => {
  // On /search (the broken one), type "cash" with pressSequentially and
  // assert the two results. No route, no delay. Then run it with
  //   npx playwright test tests/11-flaky-tests/exercise.spec.ts -g "exercise 1" --repeat-each=200 --workers=8
  // Write in this comment how many runs failed, and why the number is so low
  // on a local server.
  void page;
  void expect;
});

test.fixme('exercise 2: a different late query', async ({ page }) => {
  // Hold back "cas" instead of "ca" (page.route with a delay). Type "cash".
  // Does the wrong list appear? Write in this comment why or why not - look
  // at what /api/search returns for "cas" and for "cash".
  void page;
});

test.fixme('exercise 3: the wrong fix', async ({ page }) => {
  // Someone "fixes" exercise 1 with page.waitForTimeout(1000) before the
  // assertion. Hold back "ca" for 1500 ms and show that the test still passes
  // at first, while the page ends up wrong. Write in this comment why a
  // sleep is not a fix, and what the right assertion waits for.
  void page;
});

test.fixme('exercise 4: shared data between tests', async ({ page }) => {
  // Not a timing flake this time. Write two tests in a describe that both
  // read and change a module-level `let counter = 0`, run with
  //   --workers=2 --repeat-each=5 --fully-parallel
  // and observe a result that depends on order. Write in this comment why
  // each test must build its own data.
  void page;
});

test.fixme('exercise 5: abort instead of delay', async ({ page }) => {
  // Make the "cas" request fail with route.abort() and type "cash" on
  // /search?safe=1. Assert the final results are still right. Write in this
  // comment one more real-world cause of flakiness this simulates.
  void page;
});
