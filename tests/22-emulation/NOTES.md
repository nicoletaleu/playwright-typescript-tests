# 22 - Emulation: locale, time zone, location, colour scheme, offline

## The idea

A **browser context** carries the user's surroundings, so a test can be a
German in Berlin on any machine.

| Setting | How |
|---|---|
| language and number format | `test.use({ locale: 'de-DE' })` |
| time zone | `test.use({ timezoneId: 'Europe/Berlin' })` |
| position | `geolocation` + `permissions: ['geolocation']`, later `context.setGeolocation()` |
| dark mode, reduced motion, print | `page.emulateMedia({ colorScheme: 'dark' })` |
| network down | `context.setOffline(true)` |

- Set `locale` and `timezoneId` in any suite that asserts dates or prices;
  otherwise it passes on your laptop and fails in CI (which runs in UTC).
- Without the permission, the page gets the "denied" branch - test it too.
- Emulation is not the real thing: no real GPS, no real flaky network.

## Running it

| Command | What it does |
|---|---|
| `npx playwright test tests/22-emulation` | this lesson |
