/**
 * Lesson 15 - every test in this file starts logged in, with no login steps.
 * The `test` comes from auth.ts: one login per worker, saved to a file, and
 * each test's context loaded from it.
 */
import { expect, loginsInThisWorker, test } from './auth';
import { LoginPage } from '../../pages/LoginPage';

test('opens the secure page directly', async ({ page }) => {
  await page.goto('/secure');
  await expect(page.getByRole('heading', { name: 'Secure Area' })).toBeVisible();
});

test('logs out without logging out the other tests', async ({ page }) => {
  await page.goto('/secure');
  await new LoginPage(page).logout();
  await expect(page).toHaveURL(/\/login$/);
  // Only this test's context lost its cookie; the next test loads the file
  // again. Safe HERE because this site keeps no session on the server. In
  // an app where logout ends the session on the server, this test would log
  // out every test sharing the file - give it its own account instead.
});

test('the login ran once for this worker, not once per test', async ({ page }) => {
  await page.goto('/secure');
  await expect(page.getByRole('heading', { name: 'Secure Area' })).toBeVisible();
  // A worker fixture is set up once per worker process, and the counter
  // lives in that process. A new worker (after a failure) is a new process,
  // with its own login and its own count.
  expect(loginsInThisWorker.count).toBe(1);
});
