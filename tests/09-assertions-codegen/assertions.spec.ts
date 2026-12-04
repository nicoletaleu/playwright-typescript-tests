/**
 * Lesson 09 - assertions and Codegen.
 *
 * Two kinds of `expect`, and the difference is the whole lesson:
 * - web-first: `await expect(locator).toHaveText(...)`. It takes a locator,
 *   asks the page again and again until it passes or times out (5 s).
 * - generic: `expect(value).toBe(...)`. It takes a value you already read,
 *   checks it once, and has no idea a page exists.
 *
 * When there is no locator to give a web-first assertion - a JS variable, an
 * API, a count you compute - `expect.poll` retries a function instead, and
 * `expect(...).toPass()` retries a whole block, clicks included.
 *
 * `expect.soft` records a failure and carries on, so one run reports every
 * wrong field of a form instead of only the first.
 *
 * Codegen (`npx playwright codegen <url>`) records clicks into a test. The
 * last describe below is a recording as it came out, next to what it became.
 *
 * Page: /assertions.  Run only this lesson:  npx playwright test tests/09-assertions-codegen
 */
import { expect, test } from '../../fixtures/site';

test.beforeEach(async ({ page }) => {
  await page.goto('/assertions');
});

test.describe('web-first against generic', () => {
  test('a web-first assertion waits for the value', async ({ page }) => {
    await page.getByRole('button', { name: 'Load price' }).click();
    // The price arrives 300 ms later; toHaveText retries until then.
    await expect(page.getByLabel('Price')).toHaveText('149.00 RON');
  });

  test('a value read at once is read too early', async ({ page }) => {
    await page.getByRole('button', { name: 'Load price' }).click();
    // textContent() does not wait for any text: it returns what is there now,
    // and right after the click that is nothing. A generic expect on it
    // would fail - which is why this test asserts the empty string.
    const tooEarly = await page.getByLabel('Price').textContent();
    expect(tooEarly).toBe('');

    // Read it AFTER a web-first assertion and it is safe to compute with.
    await expect(page.getByLabel('Price')).not.toBeEmpty();
    const price = Number((await page.getByLabel('Price').textContent())?.split(' ')[0]);
    expect(price).toBeGreaterThan(100);
  });

  test('not. is web-first too: it waits for the thing to go', async ({ page }) => {
    const status = page.locator('#status');
    await page.getByRole('button', { name: 'Refresh status' }).click();
    await page.getByRole('button', { name: 'Refresh status' }).click();
    // Passes as soon as the text is no longer "Pending", not on the first look.
    await expect(status).not.toHaveText('Pending');
    await expect(status).toHaveAttribute('data-state', 'processing');
  });
});

test.describe('retrying what is not a locator', () => {
  test('expect.poll retries a function until its value matches', async ({ page }) => {
    await page.getByRole('button', { name: 'Send 3 notifications' }).click();

    // window.sentNotifications is not on screen, so no locator can wait for
    // it. poll calls the function again until the matcher passes.
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { sentNotifications: string[] }).sentNotifications.length), {
        message: 'all three notifications are sent',
        timeout: 3000,
      })
      .toBe(3);

    // The screen shows only the last one.
    await expect(page.locator('#last-notification')).toHaveText('Statement ready');
  });

  test('toPass retries a block: refresh until shipped', async ({ page }) => {
    // The status changes only when Refresh is clicked, so waiting alone never
    // gets there. toPass runs the block again until no expect in it fails.
    // The inner expect has a short timeout, or one attempt would wait 5 s.
    const status = page.locator('#status');
    await expect(async () => {
      await page.getByRole('button', { name: 'Refresh status' }).click();
      await expect(status).toHaveAttribute('data-state', 'shipped', { timeout: 300 });
    }).toPass({ intervals: [100, 200], timeout: 5000 });

    await expect(status).toHaveText('Shipped');
  });
});

test.describe('soft assertions', () => {
  test('every field of the card, reported together', async ({ page }) => {
    const card = page.getByRole('definition');
    // Each expect.soft that fails is recorded and the test goes on. The test
    // is still marked failed at the end - soft is about the report, not
    // about passing.
    await expect.soft(card.nth(0)).toHaveText('Ana Pop');
    await expect.soft(card.nth(1)).toHaveText('ana.pop@example.test');
    await expect.soft(card.nth(2)).toHaveText('Premium');
    await expect.soft(card.nth(3)).toHaveText('2027-01-15');
    await expect.soft(card.nth(4)).toHaveText('Romania');

    // Stop here if anything above failed: what follows would only add noise.
    expect(test.info().errors).toHaveLength(0);
  });

  test('or one assertion over the whole list', async ({ page }) => {
    // When the fields are a list, toHaveText([...]) checks all of them in one
    // web-first assertion and its diff shows every mismatch at once.
    await expect(page.getByRole('definition')).toHaveText([
      'Ana Pop',
      'ana.pop@example.test',
      'Premium',
      '2027-01-15',
      'Romania',
    ]);
  });
});

test.describe('Codegen', () => {
  // Recorded with:  npx playwright codegen http://127.0.0.1:<port>/assertions
  // and pasted here unchanged except for the goto, which beforeEach does:
  //
  //   await page.getByRole('button', { name: 'Load price' }).click();
  //   await page.getByText('Price:').click();
  //   await expect(page.locator('#price')).toContainText('149.00 RON');
  //
  // Codegen picks good locators (role first) but records every click,
  // including the stray one on the label, and its assertion is the one you
  // clicked in its toolbar - not necessarily the one that matters.
  test('the recording, cleaned up', async ({ page }) => {
    await page.getByRole('button', { name: 'Load price' }).click();
    await expect(page.getByLabel('Price')).toHaveText('149.00 RON');
  });
});
