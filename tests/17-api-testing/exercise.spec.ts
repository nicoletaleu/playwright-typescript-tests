/**
 * Lesson 17 - exercises. Endpoints: GET /api/search?q=, POST /login, GET /secure, GET /logout
 * Change test.fixme( to test( when you start.
 */
import { expect, test } from '../../fixtures/site';

test.fixme('exercise 1: every name, one letter at a time', async ({ request }) => {
  // For each letter a-z, call /api/search?q=<letter> and collect all the
  // names. Assert the full list has 6 names and no duplicates. Then write in
  // this comment why this test needs no browser at all.
  void request;
  void expect;
});

test.fixme('exercise 2: the empty-username login', async ({ request }) => {
  // POST /login with an empty username and maxRedirects: 0. Assert status,
  // Location and that the flash cookie says the USERNAME is invalid - the
  // same rule lesson 16's UI test checks, without a page.
  void request;
});

test.fixme('exercise 3: log out through the API', async ({ request }) => {
  // Log in with request.post (redirects followed), then GET /logout with
  // maxRedirects: 0. Assert the Set-Cookie header ends the session
  // (Max-Age=0), and that GET /secure afterwards lands on /login.
  void request;
});

test.fixme('exercise 4: a new request context', async ({ playwright, baseURL }) => {
  // const api = await playwright.request.newContext({ baseURL });
  // Log in with it, then compare: does the `request` fixture of the same
  // test see that session? Write why in this comment, and dispose the
  // context at the end (await api.dispose()).
  void playwright;
  void baseURL;
});

test.fixme('exercise 5: mock an error', async ({ page }) => {
  // Make page.route() answer /api/search with status 500 and an empty body.
  // What does the search page show? Write in this comment what a test of
  // "the page handles a server error" would assert - and what this page
  // would need first. (Read site/pages/search.html.)
  void page;
});
