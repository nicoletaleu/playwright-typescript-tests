/**
 * Lesson 24 - exercises. Pages: /events, /login.
 * Change test.fixme( to test( when you start.
 */
import { test } from '../../fixtures/site';

test.fixme('exercise 1: an automatic fixture', async ({ page }) => {
  // Make a fixture with { auto: true } that collects pageerror events and,
  // after the test, asserts the list is empty. Click "Throw" and see which
  // line of the report fails. Write in this comment why this belongs in a
  // fixture and not in every test.
  void page;
});

test.fixme('exercise 2: a clean login page', async ({ page }) => {
  // Visit /login, log in, and assert no console errors were written. Look at
  // the errors you get first: is a missing favicon a bug worth failing on?
  void page;
});
