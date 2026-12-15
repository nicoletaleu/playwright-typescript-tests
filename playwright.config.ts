import { defineConfig, devices } from '@playwright/test';

// Matches both / and \ - the path is absolute and Windows uses backslashes.
const CROSS_BROWSER = /19-cross-browser[\\/].*\.spec\.ts$/;

/**
 * No `webServer` block, although Playwright offers one. It starts a single
 * server on a fixed port before the run; tests/fixtures.ts starts one per
 * worker on port 0 instead, the same choice the Robot repo made for
 * PageServer.py: parallel workers can never fight over a port.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  // test.only left in a commit would silently skip the rest of the suite in CI.
  forbidOnly: !!process.env.CI,
  // No retries, locally or in CI. A retry turns a flaky test green and hides
  // it; Robot Day 24 is the long version of why that is the wrong default.
  retries: 0,
  // The default path ends in -chromium-win32.png / -chromium-linux.png: one
  // baseline per OS, because fonts render differently. Lesson 10 screenshots
  // only text-free elements, which render the same everywhere, so one file
  // serves Windows locally and Linux in CI.
  snapshotPathTemplate: '{testDir}/{testFileDir}/__screenshots__/{arg}{ext}',
  reporter: [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]],
  use: {
    // Kept for every failure, so a red CI run can be opened in the trace
    // viewer instead of being re-run locally to see what happened.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    // Chromium runs the whole suite. The others run only lesson 19's folder:
    // the suite is browser-neutral already, and five browsers on 160+ tests
    // would cost five times the CI minutes to learn almost nothing new.
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: CROSS_BROWSER },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testMatch: CROSS_BROWSER },
    // Phone profiles: a small viewport, touch and a mobile user agent. They
    // are emulation inside the desktop engine, not a real phone.
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, testMatch: CROSS_BROWSER },
    { name: 'mobile-safari', use: { ...devices['iPhone 14'] }, testMatch: CROSS_BROWSER },
  ],
});
