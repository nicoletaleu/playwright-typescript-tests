/**
 * Lesson 23 - custom matchers and ARIA snapshots.
 *
 * expect.extend turns a check you repeat into one word with a readable
 * failure. toMatchAriaSnapshot compares the accessibility tree (roles and
 * names) with a small YAML template: structure, without CSS or ids.
 *
 * Pages: /a11y-good, /a11y-bad, /search.
 * Run only this lesson:  npx playwright test tests/23-matchers-aria
 */
import { expect } from '../../fixtures/matchers';
import { test } from '../../fixtures/site';

test.describe('custom matchers', () => {
  test('a page matcher', async ({ page }) => {
    await page.goto('/a11y-good');
    await expect(page).toHaveNoViolations();
    await page.goto('/a11y-bad');
    await expect(page).not.toHaveNoViolations();
  });

  test('a value matcher on real data', async ({ page }) => {
    await page.goto('/search?safe=1');
    await page.getByLabel('Search').fill('ca');
    const items = page.getByRole('list', { name: 'Results' }).getByRole('listitem');
    // allTextContents() does not wait, so wait with a web-first assertion first.
    await expect(items).toHaveCount(5);
    expect(await items.allTextContents()).toBeSorted();
    expect(['b', 'a']).not.toBeSorted();
  });
});

test.describe('ARIA snapshots', () => {
  test('the form as a user of a screen reader gets it', async ({ page }) => {
    await page.goto('/a11y-good');
    await expect(page.getByRole('main')).toMatchAriaSnapshot(`
      - heading "Newsletter" [level=1]
      - img "A paper envelope"
      - paragraph: We send one email a month.
      - text: Your email
      - textbox "Your email"
      - button "Subscribe"
    `);
  });

  test('a partial template and a regular expression', async ({ page }) => {
    await page.goto('/search?safe=1');
    await page.getByLabel('Search').fill('cash');
    // Only the listed children have to be there, in this order.
    await expect(page.getByRole('list', { name: 'Results' })).toMatchAriaSnapshot(`
      - list "Results":
        - listitem: /Cash w.+/
    `);
  });

  test('the broken page shows the missing names', async ({ page }) => {
    await page.goto('/a11y-bad');
    // No name on the field and the button: the tree has nothing to show.
    await expect(page.getByRole('textbox')).toHaveAccessibleName('');
    await expect(page.getByRole('button')).toHaveAccessibleName('');
  });
});
