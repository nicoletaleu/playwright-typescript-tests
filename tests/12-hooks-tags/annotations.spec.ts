/**
 * Lesson 12 - annotations and tags.
 *
 * Annotations change how a test is run or reported:
 *   test.skip   - do not run it (always, or on a condition)
 *   test.fixme  - do not run it, it is known to be broken
 *   test.fail   - run it and EXPECT it to fail; it turns red if it passes
 *   test.slow   - triple its timeout
 * plus free-form annotations ({ type, description }) that only show up in
 * the report, e.g. a link to the bug.
 *
 * Tags pick which tests a run includes: `--grep @smoke`. A tag is a word
 * starting with @, given in `{ tag }` (preferred) or written in the title.
 *
 * Page: /login.
 * Run only this lesson:  npx playwright test tests/12-hooks-tags
 */
import { expect, test } from '../../fixtures/site';

test.describe('skip, fixme, fail, slow', () => {
  test.skip('skip: declared, never runs', async () => {
    // Shows as "skipped" in the report. Fine for a test that does not apply
    // yet; for a broken one use fixme, so the report says why.
  });

  test('skip on a condition, decided while running', async ({ page, browserName }) => {
    // Called inside the body, skip stops the test there. Here the condition
    // is false (the repo runs Chromium only until lesson 19), so it runs.
    test.skip(browserName === 'webkit', 'an example condition: skip in one browser only');
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Login Page' })).toBeVisible();
  });

  test.fixme('fixme: a known bug, not run', async () => {
    // The difference from skip is only the meaning in the report: "this is
    // broken and someone has to fix it". Lessons use it for exercises.
  });

  test('fail: a known bug, run and expected to fail', async ({ page }) => {
    // The test still runs. If it fails, the run is green ("expected to
    // fail"). If it starts to PASS, the run turns red: the bug was fixed and
    // the annotation must go. skip and fixme would never tell you that.
    test.fail(true, 'the secure page is supposed to need a login');
    await page.goto('/secure');
    // Fails: not logged in, the server redirects to /login.
    await expect(page).toHaveURL(/\/secure$/, { timeout: 1_000 });
  });

  test('slow: three times the timeout', async ({}, testInfo) => {
    const before = testInfo.timeout;
    test.slow();
    expect(testInfo.timeout).toBe(before * 3);
  });
});

test.describe('free-form annotations', () => {
  test(
    'a link to the bug, shown in the report',
    { annotation: { type: 'issue', description: 'https://github.com/nicoletaleu/playwright-typescript-tests/issues/1' } },
    async ({}, testInfo) => {
      // Added while running, for something only known at run time.
      testInfo.annotations.push({ type: 'worker', description: String(testInfo.workerIndex) });
      expect(testInfo.annotations.map((a) => a.type)).toEqual(['issue', 'worker']);
    },
  );
});

test.describe('login', { tag: '@login' }, () => {
  // A tag on the describe goes to every test inside it.

  test('smoke: the login page opens', { tag: '@smoke' }, async ({ page }, testInfo) => {
    await page.goto('/login');
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    // Tags from the describe and the test, together.
    expect(testInfo.tags).toEqual(['@login', '@smoke']);
  });

  test('regression: an empty form is rejected', { tag: ['@regression', '@negative'] }, async ({ page }, testInfo) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.locator('#flash')).toContainText('Your username is invalid!');
    expect(testInfo.tags).toEqual(['@login', '@regression', '@negative']);
  });
});

/*
 * Choosing tests by tag (grep matches the title AND the tags):
 *
 *   npx playwright test --grep @smoke                    only @smoke
 *   npx playwright test --grep-invert @slow              everything except @slow
 *   npx playwright test --grep "@smoke|@login"           either tag (OR)
 *   npx playwright test --grep "(?=.*@login)(?=.*@negative)"   both tags (AND)
 *   npm run test:smoke                                   the script in package.json
 *
 * In PowerShell, quote any pattern with | in it, or the shell takes it as a pipe.
 * The same filters can live in the config, per project: { grep: /@smoke/ }.
 */
