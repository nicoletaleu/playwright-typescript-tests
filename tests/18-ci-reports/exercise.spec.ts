/**
 * Lesson 18 - exercises. Files: .github/workflows/playwright.yml and playwright-sharded.yml
 * Change test.fixme( to test( when you start.
 */
import { expect, test } from '../../fixtures/site';

test.fixme('exercise 1: read a red run', async () => {
  // Make a test fail on purpose (a wrong expected text) on a branch, push it
  // and open the failed run in GitHub Actions. Download the playwright-report
  // artifact, unzip it, run `npx playwright show-report <folder>` and open
  // the failed test's trace. Write in this comment the three things the
  // trace showed that the CI log did not.
});

test.fixme('exercise 2: wire in the custom reporter', async () => {
  // Add ['./tests/18-ci-reports/slowest-reporter.ts', { top: 3 }] to the
  // reporter list in playwright.config.ts. Run the suite twice, with and
  // without CI=true, and write in this comment what changed in the output.
  // Then remove it: the config of this repo stays as it is.
});

test.fixme('exercise 3: a reporter that fails on slow tests', async () => {
  // Copy slowest-reporter.ts. In onEnd, set `return { status: 'failed' }`
  // when any test took more than 2 seconds (onEnd may return a result that
  // overrides the run's status). Run it against a test with a 3-second
  // waitForTimeout. Write in this comment the exit code of the run, and why
  // a timeout in the config is not the same check.
});

test.fixme('exercise 4: shards and the merged report', async () => {
  // Run the three shards on your machine, each with its own folder:
  //   PLAYWRIGHT_BLOB_OUTPUT_DIR=blobs/s1 npx playwright test --shard=1/3 --reporter=blob
  // (2/3 and 3/3 the same), copy the report-*.zip files into one folder, then
  //   npx playwright merge-reports --reporter=html ./that-folder
  // Compare the passed and skipped totals with one plain run, and write
  // them in this comment.
});

test.fixme('exercise 5: run the sharded workflow', async () => {
  // Actions -> playwright-sharded -> Run workflow. Open the run: three
  // shard jobs and one merge job. Write in this comment how long each job
  // took, how long the plain playwright.yml run takes, and at how many tests
  // sharding starts to pay for the three installs of dependencies and the
  // browser. (Hint: look at "Install the Chromium browser" in each job.)
  void expect;
});
