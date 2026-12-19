/**
 * Lesson 21 - network mocking with page.route.
 *
 * Lessons 11 and 17 used page.route to delay or replace one answer. This one
 * is the whole tool: fulfill (invent an answer), abort (no answer), fetch
 * (take the real answer and change it), continue (change the request), and
 * the assertions on what the page actually sent.
 *
 * Page: /search (safe mode). Run only this lesson:  npx playwright test tests/21-network-mocking
 */
import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/site';

const SEARCH_API = '**/api/search?*';

const results = (page: Page) => page.getByRole('list', { name: 'Results' }).getByRole('listitem');
// fill() fires one input event, so exactly one request leaves the page.
const search = (page: Page, q: string) => page.getByLabel('Search').fill(q);

test.beforeEach(async ({ page }) => {
  await page.goto('/search?safe=1');
});

test('fulfill: the page draws an answer no server gave', async ({ page }) => {
  await page.route(SEARCH_API, (route) => route.fulfill({ json: { q: 'x', results: ['Alpha', 'Beta'] } }));
  await search(page, 'x');
  await expect(results(page)).toHaveText(['Alpha', 'Beta']);
});

test('fetch + fulfill: the real answer, edited on the way', async ({ page }) => {
  await page.route(SEARCH_API, async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    data.results.push('Added by the test');
    // response: keeps the real status and headers; json: replaces the body.
    await route.fulfill({ response, json: data });
  });
  await search(page, 'coffee');
  await expect(results(page)).toHaveText(['Coffee beans', 'Added by the test']);
});

test('continue: change the request, keep the real server', async ({ page }) => {
  await page.route(SEARCH_API, async (route) => {
    const url = new URL(route.request().url());
    url.searchParams.set('q', 'car');
    await route.continue({ url: url.toString() });
  });
  await search(page, 'zzz');
  await expect(results(page)).toHaveText(['Car rental']);
});

test('abort: the network is down and the old list stays', async ({ page }) => {
  await search(page, 'coffee');
  await expect(results(page)).toHaveText(['Coffee beans']);

  await page.route(SEARCH_API, (route) => route.abort('internetdisconnected'));
  const failed = page.waitForEvent('requestfailed');
  await search(page, 'car');
  await failed;
  // The page shows no error: stale results with a new query. That is a
  // finding to report, and only a test that breaks the network sees it.
  await expect(results(page)).toHaveText(['Coffee beans']);
});

test('assert on the request: what did the page send?', async ({ page }) => {
  // Start waiting BEFORE the action, or a fast request is already gone.
  const sent = page.waitForRequest(SEARCH_API);
  await search(page, 'cash & co');
  const request = await sent;
  expect(request.method()).toBe('GET');
  expect(new URL(request.url()).searchParams.get('q')).toBe('cash & co');
});

test('times: fail once, then work', async ({ page }) => {
  // The handler is removed after one use; the next request is real.
  await page.route(SEARCH_API, (route) => route.fulfill({ json: { q: 'ca', results: [] } }), { times: 1 });
  await search(page, 'ca');
  await expect(page.locator('#results')).toHaveAttribute('data-query', 'ca');
  await expect(results(page)).toHaveCount(0);

  await search(page, 'cash');
  await expect(results(page)).toHaveText(['Cash withdrawal', 'Cashback']);
});

test('the last registered route wins; fallback passes to the one before', async ({ page }) => {
  await page.route(SEARCH_API, (route) => route.fulfill({ json: { q: 'x', results: ['from the first route'] } }));
  await page.route(SEARCH_API, async (route) => {
    if (route.request().url().includes('q=skip')) return route.fallback();
    await route.fulfill({ json: { q: 'x', results: ['from the second route'] } });
  });

  await search(page, 'abc');
  await expect(results(page)).toHaveText(['from the second route']);
  await search(page, 'skip');
  await expect(results(page)).toHaveText(['from the first route']);
});
