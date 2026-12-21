/**
 * Lesson 22 - emulation: locale, time zone, geolocation, permissions, colour
 * scheme and offline. All of them are settings of the browser context, so
 * test.use() sets them for a describe block and no test touches the machine.
 *
 * Page: /emulation. Run only this lesson:  npx playwright test tests/22-emulation
 */
import { expect, test } from '../../fixtures/site';

test.describe('German user in Berlin', () => {
  test.use({ locale: 'de-DE', timezoneId: 'Europe/Berlin' });

  test('numbers and times follow the user', async ({ page }) => {
    await page.goto('/emulation');
    // \s: the space before the euro sign is a non-breaking one.
    await expect(page.locator('#price')).toHaveText(/^1\.234,50\s€$/);
    await expect(page.locator('#time')).toHaveText('13:00');
  });
});

test.describe('US user in New York', () => {
  test.use({ locale: 'en-US', timezoneId: 'America/New_York' });

  test('the same page, another format', async ({ page }) => {
    await page.goto('/emulation');
    await expect(page.locator('#price')).toHaveText('€1,234.50');
    await expect(page.locator('#time')).toHaveText('07:00');
  });
});

test.describe('location allowed', () => {
  test.use({ geolocation: { latitude: 44.4268, longitude: 26.1025 }, permissions: ['geolocation'] });

  test('the page reads the position the test gives', async ({ page, context }) => {
    await page.goto('/emulation');
    await page.getByRole('button', { name: 'Find me' }).click();
    await expect(page.getByRole('status')).toHaveText('44.4268, 26.1025');

    // The user moves: no new context needed.
    await context.setGeolocation({ latitude: 46.7712, longitude: 23.6236 });
    await page.getByRole('button', { name: 'Find me' }).click();
    await expect(page.getByRole('status')).toHaveText('46.7712, 23.6236');
  });
});

test('location not granted: the page says so', async ({ page }) => {
  await page.goto('/emulation');
  await page.getByRole('button', { name: 'Find me' }).click();
  await expect(page.getByRole('status')).toHaveText('Location blocked');
});

test('dark mode: the media query applies', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/emulation');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(34, 34, 34)');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 250, 243)');
});

test('offline and back', async ({ page, context }) => {
  await page.goto('/emulation');
  await context.setOffline(true);
  await expect(page.getByRole('alert')).toHaveText('You are offline');
  await context.setOffline(false);
  await expect(page.getByRole('alert')).toBeEmpty();
});
