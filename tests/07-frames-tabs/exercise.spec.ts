/**
 * Lesson 07 - exercises. Pages: /frames, /windows, /login
 * Change test.fixme( to test( when you start.
 */
import { expect, test } from '../../fixtures/site';

test.fixme('exercise 1: Pay before the code', async ({ page }) => {
  // On /frames, fill the card holder and assert Pay is disabled. Enter a
  // wrong SMS code, Verify, assert "Wrong code" and that Pay is still
  // disabled. Then the right code (123456) and assert Pay is enabled.
  void page;
  void expect;
});

test.fixme('exercise 2: the empty card holder', async ({ page }) => {
  // On /frames, verify the code but leave Card holder empty, click Pay and
  // assert the message inside the frame. Assert that the page's #log stayed
  // empty - nothing was sent to the parent.
  // Write in this comment why page.locator('#payment-result') would not work.
  void page;
});

test.fixme('exercise 3: the terms tab, the wrong order', async ({ page, context }) => {
  // On /windows:
  // a) click "Read the terms" FIRST, then call context.waitForEvent('page',
  //    { timeout: 2000 }). Write in this comment what happens and why.
  // b) do it in the right order and assert the new page's URL ends in /terms.
  void page;
  void context;
});

test.fixme('exercise 4: the popup the other way', async ({ page }) => {
  // On /windows, open help, choose "Accounts", and assert #log. Use
  // Promise.all([page.waitForEvent('popup'), click]) this time instead of
  // a separate promise variable - both are correct; write in this comment
  // which you find clearer and why.
  void page;
});

test.fixme('exercise 5: log out in one context only', async ({ browser, baseURL }) => {
  // Log the same user (tomsmith) in from two contexts. Log out in the first
  // (/logout), then reload /secure in the second and assert it is still
  // logged in. Close both contexts in a finally block.
  void browser;
  void baseURL;
});
