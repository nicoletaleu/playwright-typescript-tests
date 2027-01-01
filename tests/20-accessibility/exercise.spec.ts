/**
 * Lesson 20 - exercises. Pages: /a11y-bad, /a11y-good, /login.
 * Change test.fixme( to test( when you start.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '../../fixtures/site';

test('exercise 1: read a violation', async ({ page }) => {
  // Scan /a11y-bad and console.log(JSON.stringify(results.violations[0], null, 2)).
  // Write in this comment what id, impact, helpUrl and nodes[0].html tell you,
  // and which of them you would paste into a bug report.
  await page.goto('/a11y-bad');
  const results = await new AxeBuilder({ page }).analyze();
  console.log(JSON.stringify(results.violations[0], null, 2));
});

test.fixme('exercise 2: fix one fault', async ({ page }) => {
  // Copy site/pages/a11y-bad.html to a new page and fix only the contrast
  // (change .hint to a darker grey). Scan it and assert the violations left
  // are exactly image-alt, label and button-name. Find the lowest grey that
  // still passes: color-contrast needs a ratio of 4.5:1 for normal text.
  void page;
  void expect;
});

test.fixme('exercise 3: a baseline for an old page', async ({ page }) => {
  // Scan /login, take the list of violation ids, and assert that list equals
  // an array written in the test. Add a fault to login.html (an <img> with
  // no alt) and see the test fail. Write in this comment why a baseline
  // fails on NEW problems only, and what you give up by writing it.
  void page;
});
