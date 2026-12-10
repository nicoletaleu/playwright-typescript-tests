/**
 * Lesson 13 - parallel execution: workers, serial mode, sharding.
 *
 * - A worker is a separate Node process with its own browser. This repo runs
 *   `fullyParallel: true`: every test is its own job, and any free worker
 *   takes the next one. Tests that need each other cannot work that way.
 * - Serial mode (`test.describe.configure({ mode: 'serial' })`) turns one
 *   describe back into one job: its tests run in order, in one worker, and
 *   the first failure skips the rest. For a flow whose steps depend on each
 *   other - and only for that.
 * - Sharding (`--shard=1/3`) splits the run over machines: each one runs a
 *   third of the tests. Same rule as workers, one level up: no test may rely
 *   on another one having run.
 *
 * Page: /login, /secure.  Run only this lesson:  npx playwright test tests/13-parallel
 */
import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/site';
import { LoginPage } from '../../pages/LoginPage';

test.describe('workers', () => {
  test('each test knows which worker slot it runs in', async ({}, testInfo) => {
    // parallelIndex is the slot: 0 .. workers-1, reused when a worker is
    // replaced. workerIndex is the process: it only grows. Use parallelIndex
    // for anything that must be unique among the tests running right now,
    // such as a test user per slot on a shared backend.
    expect(testInfo.parallelIndex).toBeGreaterThanOrEqual(0);
    expect(testInfo.parallelIndex).toBeLessThan(testInfo.config.workers);
    await testInfo.attach('worker', {
      body: `parallelIndex ${testInfo.parallelIndex} of ${testInfo.config.workers}, workerIndex ${testInfo.workerIndex}`,
      contentType: 'text/plain',
    });
  });

  test('every worker has its own site, on its own port', async ({ baseURL }) => {
    // fixtures/site.ts starts one server per worker on port 0, so two
    // workers can never fight over a port - or over the server's state.
    expect(baseURL).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
  });

  test('every test has its own browser context', async ({ page, context }) => {
    // Logged in here, and in no other test - even one running at the same
    // moment in the same worker. This is what makes fullyParallel safe.
    await new LoginPage(page).open();
    await new LoginPage(page).loginWithValidCredentials();
    expect((await context.cookies()).map((c) => c.name)).toContain('session');
  });
});

test.describe('serial mode: one flow, in order, on one page', () => {
  // One job: these three run in this order, in one worker, and if one fails
  // the ones after it are skipped instead of failing for the wrong reason.
  // Unlike lesson 12's beforeAll, this one runs exactly once for the group,
  // because the group is never split.
  test.describe.configure({ mode: 'serial' });

  let page: Page;
  let login: LoginPage;

  test.beforeAll(async ({ browser, siteUrl }) => {
    // The page fixture belongs to one test; a page shared by the group is
    // opened by hand, and closed by hand in afterAll.
    page = await browser.newPage({ baseURL: siteUrl });
    login = new LoginPage(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('1. log in', async () => {
    await login.open();
    await login.loginWithValidCredentials();
    await login.expectLoggedIn();
  });

  test('2. the session is still there in the next test', async () => {
    // Only true because it is the same page, and test 1 ran first.
    await page.goto('/secure');
    await expect(page).toHaveURL(/\/secure$/);
  });

  test('3. log out', async () => {
    await login.logout();
    await expect(page).toHaveURL(/\/login$/);
  });
});
