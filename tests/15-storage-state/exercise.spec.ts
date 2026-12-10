/**
 * Lesson 15 - exercises. Pages: /login, /secure
 * Change test.fixme( to test( when you start.
 */
import { expect, test } from '../../fixtures/site';
import { LoginPage } from '../../pages/LoginPage';

test.fixme('exercise 1: read the file', async ({ page, context }, testInfo) => {
  // Log in, then save the state to testInfo.outputPath('state.json').
  // Open the file (it is in test-results/) and write in this comment what
  // fields each cookie has, and which of them decide where it is sent.
  void page;
  void context;
  void testInfo;
  void LoginPage;
});

test.fixme('exercise 2: start logged in, with test.use', async () => {
  // Make a new file that logs in inside test.beforeAll, saves the state to
  // one fixed path, and uses test.use({ storageState: thatPath }) for its
  // tests. It works - the test's context is created after beforeAll. Now
  // write in this comment what it costs compared with auth.ts:
  //   - how many logins with 3 such files and 2 workers (lesson 12)?
  //   - what can happen to the fixed path when two workers run it at once?
});

test.fixme('exercise 3: an expired session', async ({ browser, baseURL }) => {
  // Build a state by hand - { cookies: [{ name: 'session', value: '',
  // domain: '127.0.0.1', path: '/', expires: -1, httpOnly: false,
  // secure: false, sameSite: 'Lax' }], origins: [] } - load it into a new
  // context and open /secure. Assert where you end up and which flash
  // message is shown.
  void browser;
  void baseURL;
  void expect;
});

test.fixme('exercise 4: two users', async () => {
  // Imagine the site had an "admin" user too. Sketch, in this comment, a
  // fixture that saves one file per role and a test.use({ role: 'admin' })
  // option that picks the file. Which fixture scope does each part need?
});

test.fixme('exercise 5: a setup project', async () => {
  // The other common way: a "setup" project in playwright.config.ts that
  // runs auth.setup.ts first, and projects with dependencies: ['setup'] and
  // use: { storageState: 'playwright/.auth/user.json' }. Write in this
  // comment why this repo could not use it as is (hint: where does the
  // site run, and on which port?) and what the per-worker fixture does
  // instead.
});
