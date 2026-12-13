/**
 * Lesson 18 - what goes into the report, and what CI does with it.
 *
 * The HTML report (npm run report) and the JUnit file are built from what the
 * tests record: steps, attachments, annotations, tags. Recording them costs a
 * line each, and it is what turns "login failed" into "failed at step 2,
 * with this response and this screenshot attached" when a CI run is red.
 *
 * Page: /login, /secure, /api/search.  Run only this lesson:  npx playwright test tests/18-ci-reports
 */
import { expect, test } from '../../fixtures/site';
import { LoginPage } from '../../pages/LoginPage';

test('steps are a tree in the report', { tag: '@report' }, async ({ page }, testInfo) => {
  const login = new LoginPage(page);

  // test.step names a stretch of the test. In the report it is a row you can
  // fold; in a failure it says which part broke, and its time is measured.
  await test.step('open the login page', async () => {
    await login.open();
  });

  const user = await test.step('log in', async () => {
    await login.loginWithValidCredentials();
    await login.expectLoggedIn();
    // A step can return a value, and steps nest.
    return await test.step('read who is logged in', async () => {
      return (await page.context().cookies()).find((c) => c.name === 'session')?.value;
    });
  });

  expect(user).toBe('tomsmith');
  expect(testInfo.title).toBe('steps are a tree in the report');
});

test('attachments travel with the result', async ({ page, request }, testInfo) => {
  await page.goto('/login');

  // Anything can be attached: a screenshot, a response body, a log. They are
  // stored next to the result and shown in the report and the trace.
  await testInfo.attach('login page', { body: await page.screenshot(), contentType: 'image/png' });
  const response = await request.get('/api/search', { params: { q: 'cash' } });
  await testInfo.attach('search response', { body: JSON.stringify(await response.json(), null, 2), contentType: 'application/json' });

  expect(testInfo.attachments.map((a) => a.name)).toEqual(['login page', 'search response']);
  expect(testInfo.attachments.map((a) => a.contentType)).toEqual(['image/png', 'application/json']);
});

test(
  'annotations and tags can filter and explain',
  { tag: ['@report', '@slow'], annotation: { type: 'issue', description: 'https://example.com/issues/42' } },
  async ({}, testInfo) => {
    // An annotation is a note on the test; the HTML report shows it, and a
    // reporter can read it. A tag is a filter: --grep @report here, and the
    // report's search box finds it too.
    // objectContaining: Playwright adds a `location` (file and line) to the
    // annotations it reads from the test declaration.
    expect(testInfo.annotations).toContainEqual(
      expect.objectContaining({ type: 'issue', description: 'https://example.com/issues/42' }),
    );
    expect(testInfo.tags).toEqual(['@report', '@slow']);
    testInfo.annotations.push({ type: 'note', description: 'added while the test ran' });
    expect(testInfo.annotations).toHaveLength(2);
  },
);

test('the config behaves differently on CI', async ({}, testInfo) => {
  // playwright.config.ts reads process.env.CI - which GitHub Actions (and
  // most CI systems) set. The workflow sets CI: "true" itself as well, so
  // the effect does not depend on the runner. Here: forbidOnly makes a
  // forgotten test.only fail the CI run instead of silently skipping the
  // rest of the suite.
  expect(testInfo.config.forbidOnly).toBe(Boolean(process.env.CI));
  // Retries stay 0 in both: lesson 11 - a retry hides the cause.
  expect(testInfo.project.retries).toBe(0);
});
