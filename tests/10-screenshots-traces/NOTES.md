# 10 - Screenshots, video, Trace Viewer

## The idea

Pictures do three different jobs:

- **Evidence** - `page.screenshot()` / `locator.screenshot()`, attached with
  `testInfo.attach(...)` so the HTML report shows what the test saw.
- **A check** - `await expect(locator).toHaveScreenshot('chart.png')`
  compares with a stored baseline. The first run writes the baseline; after
  an intended change, `--update-snapshots` rewrites it. Mask what changes on
  every run (a clock, an id), or it fails every time.
- **Debugging** - video and the **trace**: a zip with every action, a DOM
  snapshot before and after each one, network and console. Open it with
  `npx playwright show-trace trace.zip`. This repo keeps a trace and a
  screenshot of every failed test, so a red CI run is read, not re-run.

**Baselines and the OS.** Fonts render differently on Windows and Linux, so
by default each OS gets its own baseline (`chart-chromium-linux.png`). This
repo screenshots only a text-free chart and sets `snapshotPathTemplate`
without the platform, so one baseline serves both. A page with text would
need its baselines made on the same OS as CI (in Docker, or by CI itself).

`test.use({ trace })` and `({ video })` need a fresh worker, so they go at
the top of a file (or in the config), never inside a `describe`.

## The calls

| Call | Notes |
|---|---|
| `page.screenshot({ fullPage: true })` | returns a Buffer; `path` also saves it |
| `locator.screenshot({ path })` | one element |
| `testInfo.outputPath('a.png')` | this test's own folder under test-results/ |
| `testInfo.attach(name, { body, contentType })` / `({ path })` | shows in the HTML report |
| `expect(locator).toHaveScreenshot('name.png', { mask, maxDiffPixels })` | visual check; animations are stopped for it |
| `npx playwright test --update-snapshots` | write or rewrite baselines |
| `test.use({ video: 'on', trace: 'on' })` | file level; also `'retain-on-failure'` |
| `page.video()?.path()` | the file is complete after the context closes |
| `test.step('name', async () => {...})` | a heading in the report and the trace |
| `npx playwright show-trace <zip>` / `npm run report` | open a trace / the HTML report |

## In Robot Framework

Browser library: `Take Screenshot` (embedded in log.html automatically),
`Take Screenshot    selector=id=chart` for one element. Video is
`New Context    recordVideo={'dir': '...'}`. Tracing is
`New Context    tracing=trace.zip` and the file opens in the same Playwright
Trace Viewer - the library is Playwright underneath. There is no built-in
`toHaveScreenshot`; visual comparison needs an extra library.

## Interview question

**"How do you debug a test that fails only in CI?"** - Keep the trace on
failure (`trace: 'retain-on-failure'`), upload test-results/ as an artifact,
open the trace locally: every action, the DOM before and after it, network
and console, at the moment of the failure.

**"What are the problems with visual testing?"** - Dynamic content (mask
it), animations (stopped automatically), and fonts differing per OS (keep
baselines per platform, or make them where CI runs).
