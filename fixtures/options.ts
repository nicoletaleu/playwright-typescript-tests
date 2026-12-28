/**
 * Lesson 26 - fixtures that a test, a describe block or a project can set.
 */
import { test as base, expect } from './site';

interface Options {
  /** Which account `loggedIn` uses. An option: override it with test.use. */
  account: { username: string; password: string };
}

interface Fixtures {
  /** Uncaught exceptions of the page; checked after every test (auto). */
  pageErrors: string[];
  /** Logs in before the test, only for tests that ask for it. */
  loggedIn: void;
}

export const test = base.extend<Options & Fixtures>({
  account: [{ username: 'tomsmith', password: 'SuperSecretPassword!' }, { option: true }],

  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await use(errors);
      // After use() is teardown: this fails a test that otherwise passed.
      expect(errors, 'uncaught exceptions on the page').toEqual([]);
    },
    { auto: true },
  ],

  loggedIn: async ({ page, account }, use) => {
    await page.goto('/login');
    await page.getByLabel('Username').fill(account.username);
    await page.getByLabel('Password').fill(account.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await use();
  },
});

export { expect };
