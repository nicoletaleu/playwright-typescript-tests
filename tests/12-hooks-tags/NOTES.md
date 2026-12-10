# 12 - Hooks, annotations, tags

## The idea

**Hooks** run code around tests: `beforeEach` / `afterEach` around every
test in their scope, `beforeAll` / `afterAll` once per worker. Scope is the
file or the `test.describe` they are in; outer `beforeEach` runs before inner,
outer `afterEach` after inner.

- `beforeAll` runs **per worker**, not once per run, and the number of times
  is not the test's to know. With `fullyParallel` (this repo) a describe's
  tests can be spread over several workers, each running its own
  `beforeAll`; a failed test replaces the worker, and the new one runs it
  again; and two tests in a row in one worker sometimes share a `beforeAll`
  and sometimes get `afterAll` + `beforeAll` between them. So set-up there
  must be safe to run again, and a test may assert that `beforeAll` ran,
  never how many times. `hooks.spec.ts` once asserted the count: it passed
  with 6 workers locally and failed in CI with 2.
- `beforeAll` gets worker fixtures only (`browser`, `siteUrl`), never `page`.
  If a set-up step is needed by many tests, a worker-scoped **fixture** is
  usually better than `beforeAll` (lesson 16).
- `afterEach` runs after a failed test too: cleanup and attachments go there.
  `testInfo.status !== testInfo.expectedStatus` means "this test did not end
  as expected".

**Annotations** change how a test runs or is reported:

| | Runs? | Report | Use for |
|---|---|---|---|
| `test.skip` | no | skipped | does not apply here (browser, OS, env) |
| `test.fixme` | no | skipped, marked fixme | broken, someone must fix it |
| `test.fail` | yes | green if it fails, **red if it passes** | a known bug; tells you when it is fixed |
| `test.slow` | yes | normal | timeout x3 |
| `{ annotation: { type, description } }` | yes | shown on the test | a link to the bug, an owner |

All four can be called with a condition and a reason:
`test.skip(browserName === 'webkit', 'why')`.

**Tags** are words starting with `@`, in `{ tag: '@smoke' }` or
`{ tag: ['@a', '@b'] }`, on a test or a describe. `--grep` matches title and
tags; `--grep-invert` excludes.

## The calls

| Call | Notes |
|---|---|
| `test.describe('name', () => { ... })` | group; hooks and `test.use` inside apply to the group |
| `test.beforeEach(async ({ page }, testInfo) => {})` | around every test |
| `test.beforeAll(async ({ browser }) => {})` | per worker, at least once before the group's tests; count not fixed; no `page` |
| `test.skip()` / `test.skip(cond, reason)` | in the body: stops there |
| `test.fixme(...)` / `test.fail(...)` / `test.slow(...)` | same signatures |
| `test('t', { tag: '@smoke', annotation: {...} }, ...)` | details object |
| `testInfo.tags` / `testInfo.annotations` / `testInfo.status` | read them in a test or hook |
| `--grep @smoke`, `--grep-invert @slow` | regex, title + tags |
| `--grep "(?=.*@a)(?=.*@b)"` | both tags |

## In Robot Framework

| Robot | Playwright |
|---|---|
| `Suite Setup` / `Suite Teardown` | `beforeAll` / `afterAll` (but per worker) |
| `Test Setup` / `Test Teardown` | `beforeEach` / `afterEach` |
| `[Tags]` / `Force Tags` | `{ tag }` on a test / on a describe |
| `robot --include smoke --exclude slow` | `--grep @smoke --grep-invert @slow` |
| `Skip` / `Skip If` | `test.skip()` / `test.skip(cond)` |
| `robot:skip`, `robot:exclude` tags | `test.skip` / `test.fixme` |
| no direct equivalent | `test.fail` |

The Robot difference that bites: under pabot, `Suite Setup` runs once per
process too - the same trap as `beforeAll` per worker.

## Interview questions

**"What is the difference between beforeAll and beforeEach?"** - beforeEach
runs before every test and can use `page`; beforeAll runs once per worker and
gets only worker fixtures. In parallel runs it runs more than once - with
`fullyParallel`, once per test - so it cannot hold state meant to be shared
by the whole run.

**"skip, fixme or fail - which one for a known bug?"** - `test.fail`, if the
test can run: it keeps running and turns red the day the bug is fixed, so the
annotation does not outlive the bug. `fixme` if it cannot run at all.

**"How do you run only smoke tests in CI?"** - tag them `@smoke` and run
`npx playwright test --grep @smoke`, or a config project with `grep: /@smoke/`.
