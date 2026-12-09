/**
 * Lesson 07 - frames, tabs, popups, contexts.
 *
 * Four boundaries a locator does not cross on its own:
 * - an <iframe> is a separate document. `page.frameLocator(...)` (or
 *   `locator.contentFrame()`) steps inside; nested frames chain it.
 * - a new tab or popup is a separate Page. It is announced by an event, so
 *   start waiting for it BEFORE the click that opens it, as with the file
 *   chooser in lesson 04: `context.waitForEvent('page')` / `page.waitForEvent('popup')`.
 * - a browser context is a separate browser profile: its own cookies and
 *   storage. Two contexts are two users at once, in one test.
 *
 * Pages: /frames (with /frame_payment and /frame_check inside), /windows,
 * /terms, /help, /login.
 *
 * Run only this lesson:  npx playwright test tests/07-frames-tabs
 */
import { expect, test } from '../../fixtures/site';

test.describe('frames', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/frames');
  });

  test('a locator on the page does not see inside a frame', async ({ page }) => {
    // The input exists, but in another document: from the page it is not there.
    await expect(page.getByLabel('Card holder')).toHaveCount(0);

    // frameLocator picks the iframe element; everything after it is inside.
    const payment = page.frameLocator('iframe[title="Payment"]');
    await expect(payment.getByLabel('Card holder')).toBeVisible();
  });

  test('a nested frame: chain one frameLocator into the next', async ({ page }) => {
    const payment = page.frameLocator('iframe[title="Payment"]');
    const check = payment.frameLocator('iframe[title="Security check"]');

    await check.getByLabel('SMS code').fill('123456');
    await check.getByRole('button', { name: 'Verify' }).click();
    await expect(check.locator('#check-result')).toHaveText('Verified');

    // The inner frame enabled a button in the outer one.
    await expect(payment.getByRole('button', { name: 'Pay' })).toBeEnabled();
  });

  test('the whole checkout, across three documents', async ({ page }) => {
    // contentFrame() is the same step as frameLocator, from a locator you
    // already have - handy when the iframe is found by role.
    const payment = page.getByTitle('Payment').contentFrame();
    const check = payment.getByTitle('Security check').contentFrame();

    await payment.getByLabel('Card holder').fill('Ana Pop');
    await check.getByLabel('SMS code').fill('123456');
    await check.getByRole('button', { name: 'Verify' }).click();
    await payment.getByRole('button', { name: 'Pay' }).click();

    await expect(payment.locator('#payment-result')).toHaveText('Paid by Ana Pop');
    // The frame told the page, and the page's own #log shows it.
    await expect(page.locator('#log')).toHaveText('paid: Ana Pop');
  });

  test('page.frame() for the Frame object: its URL and name', async ({ page }) => {
    // frameLocator is for acting; page.frame() returns the Frame itself, for
    // what a locator cannot tell you. It does not wait, so wait first.
    await expect(page.frameLocator('iframe[name="payment"]').getByLabel('Card holder')).toBeVisible();
    const frame = page.frame({ name: 'payment' });
    expect(frame?.url()).toMatch(/\/frame_payment$/);
    expect(page.frames()).toHaveLength(3); // the page, Payment, Security check
  });
});

test.describe('tabs and popups', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/windows');
  });

  test('a link with target="_blank" opens a new page in the context', async ({ page, context }) => {
    // Start waiting, then click, then await. Awaiting first would wait for
    // an event the click has not been sent to cause yet - a timeout.
    const newPagePromise = context.waitForEvent('page');
    await page.getByRole('link', { name: 'Read the terms' }).click();
    const terms = await newPagePromise;

    await expect(terms).toHaveTitle('Terms and conditions');
    await terms.getByLabel('I have read the terms').check();
    await expect(terms.getByLabel('I have read the terms')).toBeChecked();

    // Both tabs are open, and the first one is still usable.
    expect(context.pages()).toHaveLength(2);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Windows practice');
    await terms.close();
  });

  test('a window.open popup, and what it sends back', async ({ page }) => {
    // 'popup' fires on the page that opened it; it also works with
    // rel="noopener" links, which the context-level 'page' event catches too.
    const popupPromise = page.waitForEvent('popup');
    await page.getByRole('button', { name: 'Open help' }).click();
    const help = await popupPromise;

    await expect(help.getByRole('heading', { name: 'Help' })).toBeVisible();
    // The popup closes itself after the click; wait for that before asserting.
    const closed = help.waitForEvent('close');
    // The click closes the page it is acting on. click() may still be doing
    // its last steps when that happens and then rejects with "Target page,
    // context or browser has been closed" - about 1 run in 300 under load,
    // which is how it failed once in CI. Closing is the expected result
    // here, so that one error is fine; any other error is still thrown.
    await help.getByRole('button', { name: 'Payments' }).click().catch((error) => {
      if (!help.isClosed()) throw error;
    });
    await closed;

    expect(help.isClosed()).toBe(true);
    await expect(page.locator('#log')).toHaveText('help topic: Payments');
  });
});

test.describe('contexts', () => {
  test('two users at once: cookies do not leak between contexts', async ({ browser, baseURL }) => {
    // The `page` fixture's context is made for you. More contexts are made by
    // hand, and closed by hand: they are not fixtures.
    const alice = await browser.newContext({ baseURL });
    const guest = await browser.newContext({ baseURL });
    try {
      const alicePage = await alice.newPage();
      await alicePage.goto('/login');
      await alicePage.getByLabel('Username').fill('tomsmith');
      await alicePage.getByLabel('Password').fill('SuperSecretPassword!');
      await alicePage.getByRole('button', { name: 'Login' }).click();
      await expect(alicePage).toHaveURL(/\/secure$/);

      // Same browser, same server, no session cookie: sent back to login.
      const guestPage = await guest.newPage();
      await guestPage.goto('/secure');
      await expect(guestPage).toHaveURL(/\/login$/);
      await expect(guestPage.locator('#flash')).toContainText('You must login');

      // And the reason, in the cookie jars themselves.
      expect((await alice.cookies()).map((c) => c.name)).toContain('session');
      expect((await guest.cookies()).map((c) => c.name)).not.toContain('session');
    } finally {
      await alice.close();
      await guest.close();
    }
  });
});
