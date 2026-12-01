/**
 * Lesson 05 - exercises. Pages: /tables and /datepickers
 * Change test.fixme( to test( when you start.
 */
import { expect, test } from '../../fixtures/site';

test.fixme('exercise 1: one row, by its content', async ({ page }) => {
  // On /tables, in the Transactions table, find the row for "Groceries"
  // without nth() or a row index. Assert its date, its amount and its
  // data-id. Then assert the Description column holds exactly the five
  // descriptions, in order, with a single expect.
  void page;
  void expect;
});

test.fixme('exercise 2: cancel every pending transaction', async ({ page }) => {
  // On /tables, click Cancel in every row whose data-status is "pending".
  // Do not name the rows: find them by the attribute. Careful - each click
  // removes a button, so a locator for "all Cancel buttons" shrinks while you
  // loop over it. Write in this comment how you avoided that.
  // Assert no row is pending at the end and two are cancelled.
  void page;
});

test.fixme('exercise 3: the last customer', async ({ page }) => {
  // On /tables, go to the last page using only the Next button, waiting for
  // each page by its page number. Assert the last page has 3 rows, Next is
  // disabled and the last customer is "Monica Badea" from the right city.
  // Write in this comment what fails if you assert the rows right after the
  // click without waiting for "Page 5 of 5".
  void page;
});

test.fixme('exercise 4: a text date, wrong then right', async ({ page }) => {
  // On /datepickers, type "2026-07-14" into Birth date (the wrong format)
  // and assert the error. Then type 29.02.2024 (a leap day) and assert it is
  // accepted, and 29.02.2025 and assert it is not.
  void page;
});

test.fixme('exercise 5: a calendar, backwards', async ({ page }) => {
  // Fix the clock at 2026-11-20 with page.clock.setFixedTime, open the
  // calendar, choose 2 December 2026, then open it again: it opens on
  // December. Go back to November with "Previous month" and assert that
  // 19 November is disabled and 20 November is not.
  void page;
});
