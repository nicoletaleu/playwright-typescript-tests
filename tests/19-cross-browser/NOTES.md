# 19 - Cross-browser: Chromium, Firefox, WebKit and a mobile viewport

## The idea

- Playwright drives three engines with one API: **Chromium** (Chrome, Edge),
  **Firefox** and **WebKit** (Safari's engine). Each is a **project** in
  `playwright.config.ts`; the same test file runs once per project, and the
  report shows `[webkit] › ...`.
- `browserName` is the **engine**; the project name is the **profile**. The
  Pixel 7 project is `chromium`, the iPhone 14 project is `webkit`.
- **Mobile is emulation**: `devices['Pixel 7']` sets the viewport, device
  scale factor, `isMobile`, `hasTouch` and a mobile user agent inside the
  desktop engine. It tests the layout and touch handling of *your page*;
  it does not test a phone's browser UI, keyboard or network.
- The page needs `<meta name="viewport" content="width=device-width">`, or a
  phone lays it out 980px wide and shrinks it - and your media query never
  fires (`responsive.html`; one of the checks in this lesson fails without it).
- **Do not run everything everywhere.** Chromium runs the whole suite here;
  Firefox, WebKit and the two phones run only this folder (`testMatch`).
  Five browsers on 160+ tests cost five times the minutes for little new
  information. Decide per test what is browser-neutral (a flow: all
  browsers) and what is not worth repeating (a trace or an API check).
- **When a test must care about the browser**, say why:
  `test.skip(browserName === 'webkit', 'reason')`, `test.skip(isMobile, ...)`,
  or a branch with a comment. A bare skip is a hidden hole.
- **Visual snapshots are per engine**: fonts and anti-aliasing differ, so a
  screenshot baseline taken in Chromium fails in WebKit. This repo's path
  template has no project name on purpose (lesson 10 uses text-free
  elements); a suite that compares screenshots across browsers needs
  `{projectName}` in the template and one baseline per project.
- **CI** installs all three engines: `npx playwright install --with-deps
  chromium firefox webkit` in both workflows.

## Running it

| Command | What it does |
|---|---|
| `npx playwright test tests/19-cross-browser` | all five projects |
| `npx playwright test tests/19-cross-browser --project=firefox` | one |
| `npx playwright test --project=chromium` | the whole suite, one engine |
| `npx playwright install firefox webkit` | download the other engines |
| `npx playwright test --ui` | pick the project in the UI mode |

**On this Windows machine WebKit does not start** (`Playwright.exe` exits
with a missing-DLL code before opening a page, with all the usual Visual C++
runtime DLLs present), so the `webkit` and `mobile-safari` projects are
verified in CI on Ubuntu. Locally use `--project=chromium --project=firefox
--project=mobile-chrome`. If you see
`browserType.launch: Target page, context or browser has been closed` on
WebKit, that is this, not a test.

## The calls

| Call | Notes |
|---|---|
| `projects: [{ name, use: { ...devices['Desktop Firefox'] } }]` | one project per browser or device |
| `testMatch: /pattern/` / `testIgnore` | which files a project runs |
| `browserName` | fixture: `'chromium' \| 'firefox' \| 'webkit'` |
| `isMobile`, `hasTouch` | fixtures from the device profile |
| `test.skip(condition, 'reason')` | skip for one browser or profile |
| `locator.tap()` | a touch; needs `hasTouch` |
| `page.setViewportSize({ width, height })` | resize without a device profile |
| `page.viewportSize()` | what the page was given |
| `devices['iPhone 14']`, `devices['Pixel 7']` | the profiles |

## In Robot Framework

SeleniumLibrary: `Open Browser  url  browser=firefox` per run, with a
Selenium driver for each browser (or Selenium Manager). Mobile: Chrome's
`mobileEmulation` option or AppiumLibrary on a real device. Several browsers
in one run are a loop in the pipeline (`--variable BROWSER:firefox`), not
projects in one config. Browser library (the Playwright-based one) has
`New Browser  browser=webkit`.

## Interview question

**"How do you do cross-browser testing?"** - Projects per browser in the
config; the whole suite on one engine and a smaller, browser-neutral set
on the others; skips with a reason where an engine truly differs. Real
devices only for what emulation cannot show.

**"Does Playwright WebKit equal Safari?"** - It is the same engine (the
rendering and JavaScript behaviour), not Safari the app: no Safari UI, no
iOS-specific behaviour. For those, a real-device service.

**"How do you test responsive layouts?"** - A phone profile for the real
combination (viewport, touch, user agent), or `setViewportSize` for a
breakpoint check on any browser - and the viewport meta tag in the page.
