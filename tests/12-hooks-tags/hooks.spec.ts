/**
 * Lesson 12 - hooks: describe, beforeAll / beforeEach / afterEach / afterAll.
 *
 * A hook is code that runs around tests, not inside one. The rules that
 * matter in practice:
 *
 * - beforeEach / afterEach run around EVERY test in their scope (the file, or
 *   the describe they sit in). Outer ones run first on the way in and last on
 *   the way out.
 * - beforeAll / afterAll run per worker, not once per run, and how many
 *   times is not up to the test. With fullyParallel (this repo) a describe's
 *   tests can be spread over several workers, and each runs beforeAll for
 *   itself; a failed test replaces the worker, and the new one runs it
 *   again; and even two tests in a row in ONE worker sometimes share a
 *   beforeAll and sometimes get afterAll + beforeAll in between - this file
 *   has shown both, depending on what else was in the run. So anything
 *   beforeAll sets up must be safe to set up again, and a test may assert
 *   only that it ran, never how many times. The second test below does that.
 * - beforeAll cannot use `page` or `context`: those are per test. It gets
 *   worker-scoped fixtures only (`browser`, and `siteUrl` here).
 * - afterEach runs even when the test failed, so it is where cleanup and
 *   "attach what I saw" belong.
 *
 * Page: /login, /secure.
 * Run only this lesson:  npx playwright test tests/12-hooks-tags
 */
import { expect, test } from '../../fixtures/site';
import { LoginPage } from '../../pages/LoginPage';

// One array per worker process (a module is loaded once per worker). The
// hooks write to it, the tests read it.
const log: string[] = [];

test.describe('hook order', () => {
  test.beforeAll(async () => {
    log.push('beforeAll');
  });

  test.beforeEach(async () => {
    log.push('outer beforeEach');
  });

  test.afterEach(async () => {
    log.push('outer afterEach');
  });

  test.afterAll(async () => {
    log.push('afterAll');
  });

  test.describe('nested', () => {
    test.beforeEach(async () => {
      log.push('inner beforeEach');
    });

    test.afterEach(async () => {
      log.push('inner afterEach');
    });

    test('outer hooks run first on the way in', async () => {
      // beforeAll, then the two beforeEach hooks, outer before inner.
      expect(log.slice(-3)).toEqual(['beforeAll', 'outer beforeEach', 'inner beforeEach']);
    });

    test('beforeAll has run - how many times is the scheduler\'s choice', async () => {
      // Three histories of this test, all seen in this repo:
      //   a fresh worker:            beforeAll, outer beforeEach, inner beforeEach
      //   after the test above,
      //   sharing its beforeAll:     ..., outer afterEach, outer beforeEach, inner beforeEach
      //   after it, set up again:    ..., outer afterEach, afterAll, beforeAll, outer beforeEach, ...
      // An earlier version asserted only the first: it passed with 6 workers
      // locally and failed with 2 in CI. What holds in all three: the group
      // was set up, and not torn down since.
      const lastSetUp = log.lastIndexOf('beforeAll');
      expect(lastSetUp).toBeGreaterThanOrEqual(0);
      expect(log.lastIndexOf('afterAll')).toBeLessThan(lastSetUp);
      expect(log.slice(-2)).toEqual(['outer beforeEach', 'inner beforeEach']);
    });
  });
});

test.describe('beforeEach for the common first steps', () => {
  // The usual real use: every test in the describe starts on the same page.
  // The test body is left with only what makes it different.
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.open();
  });

  test('valid login', async () => {
    await loginPage.loginWithValidCredentials();
    await loginPage.expectLoggedIn();
  });

  test('wrong password', async () => {
    await loginPage.loginWith('tomsmith', 'nope');
    await loginPage.expectRejectedWith('Your password is invalid!');
  });
});

test.describe('beforeAll gets worker fixtures only', () => {
  // `async ({ page })` here is a type error and a runtime error: there is no
  // page yet, pages belong to tests. A beforeAll that needs a browser page
  // opens its own from `browser` and must close it itself.
  let title = '';

  test.beforeAll(async ({ browser, siteUrl }) => {
    const page = await browser.newPage();
    await page.goto(`${siteUrl}/login`);
    title = await page.title();
    await page.close();
  });

  test('the value computed once is there for the test', async () => {
    expect(title).toBe('The Internet');
  });
});

test.describe('afterEach sees how the test ended', () => {
  test.afterEach(async ({ page }, testInfo) => {
    // testInfo.status is the result so far: 'passed', 'failed',
    // 'timedOut', 'skipped'. Comparing with expectedStatus (not with
    // 'passed') keeps test.fail() tests from being reported as broken.
    if (testInfo.status !== testInfo.expectedStatus) {
      await testInfo.attach('url at failure', { body: page.url(), contentType: 'text/plain' });
    }
  });

  test('a passing test attaches nothing', async ({ page }, testInfo) => {
    await page.goto('/secure');
    // Not logged in, so the server sends us back to /login.
    await expect(page).toHaveURL(/\/login$/);
    expect(testInfo.attachments).toHaveLength(0);
  });
});
