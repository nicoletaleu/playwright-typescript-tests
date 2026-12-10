/**
 * Lesson 13 - exercises. Pages: /login, /secure
 * Change test.fixme( to test( when you start.
 */
import { expect, test } from '../../fixtures/site';

test.fixme('exercise 1: watch the slots', async ({}, testInfo) => {
  // Attach testInfo.parallelIndex and testInfo.workerIndex, then run
  //   npx playwright test tests/13-parallel --workers=1
  //   npx playwright test tests/13-parallel --workers=4
  // and open the report (npm run report). Write in this comment what the
  // two numbers were in each run, and why workerIndex can be higher than the
  // number of workers.
  void testInfo;
  void expect;
});

test.fixme('exercise 2: a serial flow that breaks', async ({ browser, siteUrl }) => {
  // Copy the serial describe from parallel.spec.ts into this file, and make
  // step 2 fail on purpose (expect a URL ending in /nowhere). Run it and
  // write in this comment what the report says about step 3, and why that
  // is better than letting step 3 run.
  void browser;
  void siteUrl;
});

test.fixme('exercise 3: the same flow without serial mode', async ({ browser, siteUrl }) => {
  // In your copy, remove test.describe.configure({ mode: 'serial' }) and run
  // with --workers=3 --repeat-each=5. Write in this comment what failed and
  // why: which worker ran which step, and who opened the page each used.
  void browser;
  void siteUrl;
});

test.fixme('exercise 4: three shards, one suite', async () => {
  // Run the whole suite as three shards:
  //   npx playwright test --shard=1/3
  //   npx playwright test --shard=2/3
  //   npx playwright test --shard=3/3
  // Add up passed + skipped of the three and compare with one plain run.
  // Write the numbers in this comment, and where the serial describe of this
  // lesson ended up (one shard, or split?).
});

test.fixme('exercise 5: data that cannot collide', async ({ page }, testInfo) => {
  // Imagine the site saved users in a database shared by all workers. Build a
  // username that two tests running at the same time can never both use -
  // from testInfo.parallelIndex and something that changes per run - and
  // assert its format with a regular expression. Write in this comment why
  // a fixed name like "test-user" would make the suite flaky under workers.
  void page;
  void testInfo;
});
