/**
 * Lesson 26 - fixture options and automatic fixtures (fixtures/options.ts).
 *
 * Pages: /login, /secure, /events.
 * Run only this lesson:  npx playwright test tests/26-fixture-options
 */
import { expect, test } from '../../fixtures/options';

test('a fixture runs only when a test asks for it', async ({ page }) => {
  await page.goto('/secure');
  // loggedIn was not asked for, so the site redirects to the login page.
  await expect(page).toHaveURL(/\/login$/);
});

test('loggedIn: the arrange step is one word', async ({ page, loggedIn }) => {
  await expect(page).toHaveURL(/\/secure$/);
});

test.describe('another account', () => {
  // The option changes; the fixture that reads it does not.
  test.use({ account: { username: 'nobody', password: 'x' } });

  test('is rejected', async ({ page, loggedIn }) => {
    await expect(page.getByText('Your username is invalid!')).toBeVisible();
  });
});

test('the auto fixture watches without being named', async ({ page }) => {
  // Expected to fail: the exception is caught by pageErrors at teardown.
  test.fail();
  await page.goto('/events');
  const crash = page.waitForEvent('pageerror');
  await page.getByRole('button', { name: 'Throw' }).click();
  await crash;
});

test('a test can read what the auto fixture collected', async ({ page, pageErrors }) => {
  await page.goto('/events');
  await page.getByRole('button', { name: 'Throw' }).click();
  await expect.poll(() => pageErrors.length).toBe(1);
  pageErrors.length = 0; // expected here, so do not fail on it
});
