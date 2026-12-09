/**
 * Lesson 12 - hooks: describe, beforeAll / beforeEach / afterEach / afterAll.
 *
 * A hook is code that runs around tests, not inside one. The rules that
 * matter in practice:
 *
 * - beforeEach / afterEach run around EVERY test in their scope (the file, or
 *   the describe they sit in). Outer ones run first on the way in and last on
 *   the way out.
 * - beforeAll / afterAll run once per worker, not once per run - and with
 *   fullyParallel (this repo) it is less than that: every test is scheduled
 *   on its own, so beforeAll and afterAll run around EACH test, even two
 *   tests in a row in the same worker. The test below proves it. Without
 *   fullyParallel, a file's tests share one worker and one beforeAll.
 *   Either way, anything beforeAll sets up must be safe to set up twice.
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

    test('under fullyParallel, beforeAll runs again for every test', async () => {
      // The same three, again. If this worker ran the test above first, the
      // log also holds its afterEach hooks (inner, then outer) - and no
      // shared beforeAll: the describe was set up again for this test.
      expect(log.slice(-3)).toEqual(['beforeAll', 'outer beforeEach', 'inner beforeEach']);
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
