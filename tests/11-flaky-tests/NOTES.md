# 11 - Flaky tests

## The idea

A flaky test passes and fails on the same code. Usual causes, most common
first:

- **Timing the test does not control** - two responses racing, a debounce,
  an animation. Here: search-as-you-type draws every response when it
  arrives, so a late answer to "ca" overwrites the answer to "cash".
- **An assertion that does not wait** - a value read once
  (`textContent()`, `isVisible()`) instead of a web-first `expect`, or a
  web-first `expect` on something that is *already* true from an earlier
  step, so it passes before the step you meant has happened.
- **Shared state** - data one test creates and another changes, under
  parallel workers.
- **The environment** - slow CI runners, a network call to someone else's
  server. This repo serves its own site for exactly that reason.

**Find it:** `--repeat-each=100 --workers=8`, then open the trace of a
failed run. **Pin it:** control the timing with `page.route` (delay, abort,
fulfill), so the bad order happens every run. **Fix the cause**, in the test
or in the app, and keep the pinned test as proof.

**Retries hide it.** `retries: 2` turns "failed once" into green with a
"flaky" label most people stop reading. The bug is still there and users
still hit it. This repo uses `retries: 0`; if a suite must retry, track the
flaky count and treat it as a failure (`--fail-on-flaky-tests`).

`waitForTimeout` is not a fix: it makes the race less likely on your machine
and still loses on a slower one.

## The calls

| Call | Notes |
|---|---|
| `npx playwright test <file> --repeat-each=50 --workers=8` | find a flake |
| `page.route(predicate, async route => { await sleep; await route.continue(); })` | delay one response |
| `route.abort()` / `route.fulfill({ json })` | a failed or a made-up response |
| `page.waitForResponse(predicate)` | wait for the late one itself |
| `page.on('request', r => ...)` | count what the page sent |
| `pressSequentially` vs `fill` | one input event per key vs one in total |
| `test.describe.configure({ retries: 1 })` / `testInfo.retry` | per describe; which attempt this is |
| `--fail-on-flaky-tests` | a flaky result fails the run |

## In Robot Framework

The same causes, the same fix. `pabot` is the parallel runner that exposes
shared-state flakes; `--rerunfailed` is the retry that hides them. Browser
library can delay a response too (`Wait For Response` plus a mocked route
with `Route URL`), because it is Playwright underneath.

## Interview question

**"A test fails one time in twenty in CI. What do you do?"** - Not a retry.
Reproduce it with `--repeat-each` and the trace from CI; find which wait or
which data is wrong; make the bad timing happen on purpose (`page.route`); fix
the cause; keep the deterministic test.

**"Why not just add retries?"** - A retry tells you the test is flaky and
then reports it green. If the flake is a real race in the app, users get the
wrong result and nobody is told.
