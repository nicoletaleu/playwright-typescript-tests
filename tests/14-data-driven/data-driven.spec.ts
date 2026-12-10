/**
 * Lesson 14 - data-driven tests: one test body, many rows of data.
 *
 * - A loop around test() makes one test per row, at collection time. Each
 *   row is a separate test: its own title, its own result, its own retry,
 *   and with fullyParallel (this repo) it can run in any worker.
 * - The title must carry something unique from the row - an id column -
 *   or Playwright refuses the duplicate titles.
 * - The data lives in files next to the test: data/logins.json and
 *   data/logins.csv. The readers in data.ts check every row and throw on a
 *   bad one, so a typo in the data stops the run instead of becoming a
 *   confusing failure.
 *
 * Page: /login.  Run only this lesson:  npx playwright test tests/14-data-driven
 */
import { expect, test } from '../../fixtures/site';
import { LoginPage } from '../../pages/LoginPage';
import { type LoginCase, loginsFromCsv, loginsFromJson, parseCsv } from './data';

async function tryLogin(login: LoginPage, row: LoginCase): Promise<void> {
  await login.open();
  await login.loginWith(row.username, row.password);
  if (row.expected === 'You logged into a secure area!') {
    await login.expectLoggedIn();
  } else {
    await login.expectRejectedWith(row.expected);
  }
}

test.describe('logins from JSON', () => {
  for (const row of loginsFromJson()) {
    test(`json: ${row.id}`, async ({ page }) => {
      await tryLogin(new LoginPage(page), row);
    });
  }
});

test.describe('logins from CSV', () => {
  // The CSV has the rows JSON makes awkward to spot: a comma and quotes
  // inside a password, and a trailing space in a username.
  for (const row of loginsFromCsv()) {
    test(`csv: ${row.id}`, async ({ page }) => {
      await tryLogin(new LoginPage(page), row);
    });
  }
});

test.describe('the data itself', () => {
  test('both files cover a success and each kind of failure', () => {
    // A data file that lost its only "valid" row would still pass - with
    // fewer tests. This catches the coverage, not just the rows.
    for (const rows of [loginsFromJson(), loginsFromCsv()]) {
      expect(new Set(rows.map((row) => row.expected))).toEqual(
        new Set(['You logged into a secure area!', 'Your username is invalid!', 'Your password is invalid!']),
      );
    }
  });

  test('the CSV reader keeps quotes, commas and spaces', () => {
    // Without a browser: the parser is plain code and gets a plain test.
    expect(parseCsv('a,"b,c","say ""hi""", d \r\n')).toEqual([['a', 'b,c', 'say "hi"', ' d ']]);
    expect(() => parseCsv('a,"never closed')).toThrow('never closed');
  });
});
