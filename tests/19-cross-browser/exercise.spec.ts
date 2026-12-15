/**
 * Lesson 19 - exercises. Page: /responsive. Projects: see playwright.config.ts
 * Change test.fixme( to test( when you start. Because this folder is in the
 * CROSS_BROWSER pattern, each exercise runs in all five projects.
 */
import { expect, test } from '../../fixtures/site';

test.fixme('exercise 1: run one browser', async () => {
  // Run this folder with --project=firefox, then with two --project flags
  // at once. Write in this comment how many tests ran each time, and why
  // npx playwright test --list shows the project name in square brackets.
});

test.fixme('exercise 2: no viewport meta', async ({ page, isMobile }) => {
  // Copy site/pages/responsive.html to a new page without the
  // <meta name="viewport"> tag, open it in the mobile-chrome project and
  // read page.viewportSize() and window.innerWidth. Write in this comment
  // which of the two numbers changes, and why the Menu button never shows.
  void page;
  void isMobile;
  void expect;
});

test.fixme('exercise 3: a browser-specific skip', async ({ browserName }) => {
  // Pick one test in cross-browser.spec.ts and skip it for webkit with a
  // reason: test.skip(browserName === 'webkit', 'reason'). Run the folder
  // and find the skipped test in the list. Write in this comment why the
  // reason is mandatory in practice - who reads the list of skips, and when?
  void browserName;
});

test.fixme('exercise 4: another phone', async () => {
  // In playwright.config.ts add a project for devices['Galaxy S9+'] (or any
  // name from node_modules/playwright-core/lib/server/deviceDescriptors.js)
  // with the same testMatch. Compare its viewport and user agent with the
  // Pixel 7 project's in the attached 'profile' text. Remove it afterwards.
});

test.fixme('exercise 5: what emulation does not test', async () => {
  // The mobile projects are emulation inside a desktop engine. List in this
  // comment three things a real phone has that they do not (think: its
  // browser UI, its keyboard, its network) and where you would test them
  // (a real-device cloud such as BrowserStack, or manually).
});
