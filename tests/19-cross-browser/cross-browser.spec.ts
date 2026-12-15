/**
 * Lesson 19 - cross-browser: Chromium, Firefox, WebKit and a mobile viewport.
 *
 * playwright.config.ts has five projects. Chromium runs the whole suite; the
 * other four run only this folder (their `testMatch`): Firefox and WebKit as
 * desktop browsers, and two phone profiles - Pixel 7 (Chromium engine) and
 * iPhone 14 (WebKit engine) - which add a small viewport, touch and a mobile
 * user agent. The same test file runs once per project; the project name is
 * in the report: "[webkit] > ...".
 *
 * Two rules of thumb:
 * - A test should not care which browser runs it, unless the browser is the
 *   point. When it does care, say why (a skip with a reason, a branch with a
 *   comment).
 * - Run the cheap, browser-neutral checks everywhere and the expensive ones
 *   in one browser: all five projects on the whole suite would run it 5 times.
 *
 * Pages: /login, /responsive.  Run only this lesson:  npx playwright test tests/19-cross-browser
 * One browser:  npx playwright test tests/19-cross-browser --project=webkit
 */
import { expect, test } from '../../fixtures/site';
import { LoginPage } from '../../pages/LoginPage';

test.describe('the same test, every browser', () => {
  test('the user agent names the engine', async ({ page, browserName }) => {
    await page.goto('/login');
    const agent = await page.evaluate(() => navigator.userAgent);
    // browserName is the ENGINE: chromium, firefox or webkit - Pixel 7 is
    // chromium, iPhone 14 is webkit. The project name says which profile.
    const marker = { chromium: /Chrome\//, firefox: /Firefox\//, webkit: /Safari\// }[browserName];
    expect(agent).toMatch(marker);
    // Safari's agent has no "Chrome", Chromium's contains both words.
    if (browserName === 'webkit') expect(agent).not.toMatch(/Chrome\//);
  });

  test('logging in works the same', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.loginWithValidCredentials();
    await login.expectLoggedIn();
    await login.logout();
  });

  test('a wrong password is rejected the same way', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.loginWith('tomsmith', 'wrong');
    await login.expectRejectedWith('Your password is invalid!');
  });

  test('engines differ in what they offer - feature detection', async ({ page, browserName }) => {
    await page.goto('/login');
    // navigator.userAgentData is a Chromium-only API. Not something an app
    // test should assert; it shows that "works in Chrome" is not "works".
    const hasUserAgentData = await page.evaluate(() => 'userAgentData' in navigator);
    expect(hasUserAgentData).toBe(browserName === 'chromium');
  });
});

test.describe('layout: desktop and phone', () => {
  test('wide screen: the links are in the header, no Menu button', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a phone viewport is narrower than the breakpoint');
    await page.goto('/responsive');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
  });

  test('phone: the links open from the Menu button', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'needs a phone profile: Pixel 7 or iPhone 14');
    await page.goto('/responsive');
    const menu = page.getByRole('button', { name: 'Menu' });
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeHidden();

    // tap(), not click(): what a finger does. It needs `hasTouch`, which the
    // phone profiles set; on a desktop project it would throw.
    await menu.tap();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  });

  test('a desktop browser resized below the breakpoint folds the menu too', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a phone has no window to resize');
    await page.goto('/responsive');
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
    // The page is the same; only the viewport changed. This is the cheap way
    // to test a layout without a device profile.
    await page.setViewportSize({ width: 500, height: 800 });
    await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeHidden();
  });

  test('the phone profile reports itself', async ({ page, isMobile, hasTouch }, testInfo) => {
    await page.goto('/responsive');
    const viewport = page.viewportSize();
    await testInfo.attach('profile', {
      body: `${testInfo.project.name}: ${viewport?.width}x${viewport?.height}, isMobile=${isMobile}, hasTouch=${hasTouch}`,
      contentType: 'text/plain',
    });
    // Phones in this config are narrower than the 600px breakpoint, desktops wider.
    expect((viewport?.width ?? 0) < 600).toBe(isMobile);
    expect(hasTouch).toBe(isMobile);
  });
});
