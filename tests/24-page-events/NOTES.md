# 24 - Page events

## The idea

A page can look right and be broken. Listen to what it does:

| What | How |
|---|---|
| `console.error` | `page.on('console', m => m.type() === 'error')` |
| uncaught exception | `page.on('pageerror', ...)` |
| file download | `page.waitForEvent('download')`, then `download.path()` |
| overlay at random moments | `page.addLocatorHandler(locator, handler)` |
| state before the page loads | `page.addInitScript(fn)` |

- Register the listener **before** the action.
- `addLocatorHandler` is for overlays you do not control (cookie banners,
  offers). If the overlay is what you are testing, click it yourself.
- Failing every test on console errors is useful only with a short, written
  list of the errors you accept.

## Running it

| Command | What it does |
|---|---|
| `npx playwright test tests/24-page-events` | this lesson |
