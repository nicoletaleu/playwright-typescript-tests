/**
 * Lesson 21 - exercises. Page: /search?safe=1.
 * Change test.fixme( to test( when you start.
 */
import { expect, test } from '../../fixtures/site';

test.fixme('exercise 1: an empty answer', async ({ page }) => {
  // Answer every search with an empty results list and assert the page shows
  // no items. Write in this comment what a real user would see, and whether
  // you would report it.
  void page;
  void expect;
});

test.fixme('exercise 2: count the requests', async ({ page }) => {
  // Collect requests with page.on('request'), then type "cash" with
  // pressSequentially instead of fill. Assert how many search requests left
  // the page. Write in this comment why a real app would debounce this.
  void page;
});

test.fixme('exercise 3: record and replay with a HAR file', async ({ page }) => {
  // Use page.routeFromHAR('<folder>/search.har', { url: '**/api/**', update: true })
  // once to record, then set update to false and run again. Write in this
  // comment what breaks when the server changes and the HAR does not.
  void page;
});
