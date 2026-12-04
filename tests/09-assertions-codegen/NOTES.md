# 09 - Assertions and Codegen

## The idea

- **Web-first** - `await expect(locator).toHaveText(...)`. Takes a locator,
  re-reads the page until it passes or times out (5 s by default). `not.` is
  retried too: it waits for the thing to go away.
- **Generic** - `expect(value).toBe(...)`. Checks a value once. Read a value
  (`textContent()`, `getAttribute()`) only after a web-first assertion has
  waited for it, and only to compute with it.
- **Nothing to point a locator at** (a JS variable, an API, a file):
  `expect.poll(() => value)` retries the function.
- **The value changes only if you act again** (refresh, re-send):
  `expect(async () => { act; assert }).toPass()` retries the whole block. Give
  the inner assertion a short timeout, or each attempt waits 5 s.
- **Many independent checks** - `expect.soft` reports all failures in one
  run; the test still fails. For a list of fields, one `toHaveText([...])`
  does the same with less code.

**Codegen** (`npx playwright codegen <url>`) records a test while you click.
It picks role-based locators, but records every click, even stray ones, and
only the assertions you add from its toolbar. Treat the output as a draft.

## The calls

| Call | Notes |
|---|---|
| `await expect(locator).toHaveText / toHaveValue / toHaveAttribute / toBeVisible` | web-first, retried |
| `await expect(locator).not.toHaveText('Pending')` | waits for it to change |
| `expect(value).toBe / toEqual / toBeGreaterThan / toContain` | once, no page |
| `await expect.poll(fn, { message, timeout, intervals }).toBe(x)` | retries `fn` |
| `await expect(async () => {...}).toPass({ timeout, intervals })` | retries a block |
| `await expect.soft(locator).toHaveText(...)` | failure recorded, test continues |
| `test.info().errors` | the soft failures so far |
| `expect(locator).toHaveText(..., { timeout: 300 })` | per-assertion timeout |
| `npx playwright codegen <url>` | records; `--target=javascript`, `--save-storage` |

## In Robot Framework

Browser library assertions are built into the getters:
`Get Text    id=price    ==    149.00 RON` retries until the value matches -
web-first by default. `Wait Until Keyword Succeeds    5s    100ms    ...`
is `toPass`. `Run Keyword And Continue On Failure` is `expect.soft`. There is
no recorder in Robot; Browser library users run `npx playwright codegen` too.

## Interview question

**"What is a web-first assertion?"** - One that takes a locator and retries
until the condition holds or the timeout ends, so the test does not need
manual waits. `expect(await locator.textContent()).toBe(x)` is not one: it
reads once and fails if the page is a moment late.

**"When would you use expect.poll or toPass?"** - `poll` when the value is
not in the DOM (a variable, an API response); `toPass` when getting a new
value needs an action, such as clicking Refresh.

**"Would you commit a Codegen recording as it is?"** - No: remove stray
actions, add the assertions that matter, and move repeated steps into a page
object.
