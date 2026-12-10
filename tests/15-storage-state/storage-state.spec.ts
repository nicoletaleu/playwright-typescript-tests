/**
 * Lesson 15 - storage state: log in once, reuse the session.
 *
 * - A logged-in browser is just state: cookies, plus localStorage per origin.
 *   context.storageState() returns it (or writes it to a file);
 *   browser.newContext({ storageState }) starts a new context with it.
 * - That skips the login form in every test that is not about logging in -
 *   faster, and a broken login page fails the login tests, not all of them.
 * - Cookies belong to a host, localStorage to an origin (host AND port). The
 *   last test here shows the difference with two copies of the site.
 *
 * logged-in.spec.ts does it for a whole file with a fixture (auth.ts).
 *
 * Pages: /login, /secure.  Run only this lesson:  npx playwright test tests/15-storage-state
 */
import { startSite } from '../../site/server';
import { expect, test } from '../../fixtures/site';
import { LoginPage } from '../../pages/LoginPage';

test.describe('saving and loading state by hand', () => {
  test('storageState() holds the session cookie', async ({ page, context }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.loginWithValidCredentials();
    await login.expectLoggedIn();

    const state = await context.storageState();
    // This site's session cookie is the username in plain text; a real one
    // is a random token - but either way, the file is a credential.
    expect(state.cookies).toContainEqual(
      expect.objectContaining({ name: 'session', value: 'tomsmith', domain: '127.0.0.1', path: '/' }),
    );
  });

  test('a new context loaded with it starts logged in', async ({ page, context, browser, baseURL }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.loginWithValidCredentials();
    const state = await context.storageState();

    // A brand-new context: no shared cookies with the first one - until it
    // is given the saved state.
    const loggedIn = await browser.newContext({ baseURL, storageState: state });
    const fresh = await browser.newContext({ baseURL });
    try {
      const loggedInPage = await loggedIn.newPage();
      await loggedInPage.goto('/secure');
      await expect(loggedInPage.getByRole('heading', { name: 'Secure Area' })).toBeVisible();

      const freshPage = await fresh.newPage();
      await freshPage.goto('/secure');
      await expect(freshPage).toHaveURL(/\/login$/);
    } finally {
      await loggedIn.close();
      await fresh.close();
    }
  });

  test('cookies follow the host, localStorage the origin', async ({ page, context, browser, baseURL }) => {
    const login = new LoginPage(page);
    await login.open();
    await page.evaluate(() => localStorage.setItem('theme', 'dark'));
    await login.loginWithValidCredentials();
    const state = await context.storageState();
    expect(state.origins).toEqual([
      { origin: baseURL, localStorage: [{ name: 'theme', value: 'dark' }] },
    ]);

    // A second copy of the site: same host (127.0.0.1), another port.
    const other = await startSite();
    const restored = await browser.newContext({ storageState: state });
    try {
      const otherPage = await restored.newPage();
      await otherPage.goto(`${other.url}/secure`);
      // The cookie came along - cookies ignore the port...
      await expect(otherPage.getByRole('heading', { name: 'Secure Area' })).toBeVisible();
      // ...localStorage did not: it belongs to the old origin only.
      expect(await otherPage.evaluate(() => localStorage.getItem('theme'))).toBeNull();

      await otherPage.goto(`${baseURL}/secure`);
      expect(await otherPage.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
    } finally {
      await restored.close();
      await other.close();
    }
  });
});
