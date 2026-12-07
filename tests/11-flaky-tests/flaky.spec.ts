/**
 * Lesson 11 - flaky tests: make one on purpose, find the cause, and see why
 * a retry hides it.
 *
 * A flaky test passes and fails on the same code. The cause is almost always
 * timing the test does not control: two responses racing, an animation, data
 * another test changed. The page here has a real race - search-as-you-type
 * draws every response when it arrives, so a slow early answer overwrites the
 * right one. On a local server the responses nearly always come in order, so
 * a plain test of it passes 999 times in 1000.
 *
 * The method:
 * 1. find it: `npx playwright test <file> --repeat-each=50` (and more
 *    `--workers` to add load), then read the trace of a failed run;
 * 2. make it happen every time: control the timing with page.route, so the
 *    bad order is not luck but the test's setup;
 * 3. fix the cause (here, in the page), and keep that test as the proof.
 *
 * Page: /search (and /search?safe=1, the fixed version).
 * Run only this lesson:  npx playwright test tests/11-flaky-tests
 */
import type { Page, Route } from '@playwright/test';
import { expect, test } from '../../fixtures/site';

const isSearch = (q: string) => (url: URL) => url.pathname === '/api/search' && url.searchParams.get('q') === q;

/** Holds back the answer to one query, so it arrives after the others. */
async function delay(page: Page, q: string, ms: number): Promise<void> {
  await page.route(isSearch(q), async (route: Route) => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    await route.continue();
  });
}

test('fill sends one request; typing sends one per key', async ({ page }) => {
  // The race needs several requests in flight. fill() fires a single input
  // event, so a test that uses fill can never see this bug - it passes
  // because it does not do what a user does.
  const queries: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.pathname === '/api/search') queries.push(u.searchParams.get('q') ?? '');
  });
  await page.goto('/search');
  const results = page.getByRole('list', { name: 'Results' });

  await page.getByLabel('Search').fill('cash');
  await expect(results).toHaveAttribute('data-query', 'cash');
  expect(queries).toEqual(['cash']);

  await page.getByLabel('Search').clear();
  queries.length = 0;
  await page.getByLabel('Search').pressSequentially('cash');
  // Not `expect(results).toHaveAttribute('data-query', 'cash')` here: it
  // already says "cash" from the fill above, so it would pass at once, before
  // the four requests are counted - a flaky check in a lesson about flakiness.
  // Poll the thing being asserted instead. (The empty query is the clear().)
  await expect.poll(() => queries.filter(Boolean)).toEqual(['c', 'ca', 'cas', 'cash']);
});

test('reproduce it: hold back "ca" and the wrong results win', async ({ page }) => {
  // The bug, on demand. This test documents the broken page: it passes
  // because the race happens every time now.
  await delay(page, 'ca', 500);
  await page.goto('/search');
  await page.getByLabel('Search').pressSequentially('cash');

  const results = page.getByRole('list', { name: 'Results' });
  // First the right answer arrives...
  await expect(results.getByRole('listitem')).toHaveText(['Cash withdrawal', 'Cashback']);
  // ...then the late "ca" answer replaces it.
  await expect(results).toHaveAttribute('data-query', 'ca');
  await expect(results.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByLabel('Search')).toHaveValue('cash'); // the box still says cash
});

test('the fixed page under the same race', async ({ page }) => {
  await delay(page, 'ca', 500);
  await page.goto('/search?safe=1');

  // Wait for the late response itself. Without this the assertion below
  // could pass BEFORE the stale answer arrives - green for the wrong reason.
  const late = page.waitForResponse((r) => isSearch('ca')(new URL(r.url())));
  await page.getByLabel('Search').pressSequentially('cash');
  await late;

  const results = page.getByRole('list', { name: 'Results' });
  await expect(results.getByRole('listitem')).toHaveText(['Cash withdrawal', 'Cashback']);
  await expect(results).toHaveAttribute('data-query', 'cash');
});

test.describe('why a retry hides it', () => {
  // This repo runs with retries: 0. Here, one retry, and the race only on
  // the first attempt - a stand-in for "slow CI runner, once". The run ends
  // green and the summary says "1 flaky": the bug is still in the page.
  // Skipped unless asked for, so the normal run's summary stays clean:
  //   FLAKY_DEMO=1 npx playwright test tests/11-flaky-tests     (bash)
  //   $env:FLAKY_DEMO=1; npx playwright test tests/11-flaky-tests  (PowerShell)
  test.describe.configure({ retries: 1 });
  test.skip(!process.env.FLAKY_DEMO, 'set FLAKY_DEMO=1 to watch a retry hide a bug');

  test('passes on the retry, fails on the first try', async ({ page }, testInfo) => {
    if (testInfo.retry === 0) await delay(page, 'ca', 500);
    await page.goto('/search');
    const late = page.waitForResponse((r) => isSearch('ca')(new URL(r.url())));
    await page.getByLabel('Search').pressSequentially('cash');
    await late;
    await expect(page.getByRole('list', { name: 'Results' })).toHaveAttribute('data-query', 'cash', { timeout: 1000 });
  });
});
