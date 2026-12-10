/**
 * Lesson 15 - a `test` whose page starts logged in.
 *
 * One login per worker, through the real login form, saved with
 * context.storageState() to a file; every test of that worker then gets a
 * fresh context loaded from the file. Each test still has its own context -
 * what is shared is the starting state, not the browser.
 *
 * The file goes in the project's output folder (test-results/), which
 * Playwright empties at the start of a run and .gitignore keeps out of git:
 * a saved session is a credential and must never be committed.
 */
import { join } from 'node:path';
import { expect, test as base } from '../../fixtures/site';
import { LoginPage } from '../../pages/LoginPage';

/** Logins done by this worker process. Read by a test to show it is one. */
export const loginsInThisWorker = { count: 0 };

export const test = base.extend<object, { workerStorageState: string }>({
  workerStorageState: [
    async ({ browser, siteUrl }, use, workerInfo) => {
      // parallelIndex in the name: two workers running at the same time
      // never write the same file.
      const file = join(workerInfo.project.outputDir, '.auth', `worker-${workerInfo.parallelIndex}.json`);
      const context = await browser.newContext({ baseURL: siteUrl });
      const login = new LoginPage(await context.newPage());
      await login.open();
      await login.loginWithValidCredentials();
      await login.expectLoggedIn();
      await context.storageState({ path: file });
      await context.close();
      loginsInThisWorker.count++;
      await use(file);
    },
    { scope: 'worker' },
  ],

  // The built-in option every context is created with. Overriding it here
  // is all it takes: the page fixture's context loads the saved file.
  storageState: async ({ workerStorageState }, use) => {
    await use(workerStorageState);
  },
});

export { expect };
