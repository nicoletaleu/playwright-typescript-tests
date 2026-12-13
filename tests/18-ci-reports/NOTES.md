# 18 - CI and reports

## The idea

- **A CI run is a clean machine** that checks out the repo, installs
  dependencies (`npm ci`: exactly the lockfile, fails if it disagrees),
  installs the browser, type-checks, runs the tests, and **keeps the
  evidence**. `playwright.yml` does that for every push and pull request.
- The suite needs no network: the site is served from this repo on a free
  port per worker, so a red run means the tests or the pages, never someone
  else's server.
- **`CI=true`** is what GitHub Actions sets (the workflow sets it too).
  `playwright.config.ts` reads it: `forbidOnly` turns a forgotten
  `test.only` into a failed run instead of a silently skipped suite.
  Retries stay 0 (lesson 11).
- **Reporters** - what the run writes. This repo uses `list` (console),
  `html` (folders `playwright-report/`, open with `npm run report`) and
  `junit` (`test-results/junit.xml`, for tools that read JUnit). Others:
  `line`, `dot`, `json`, `github` (annotations on the pull request) and
  `blob`. The CLI `--reporter=` replaces the config's list for one run.
- **Artifacts**: `if: always()` on the upload step, because a red run is
  when the report and the traces are opened. `retention-days` limits how
  long GitHub keeps them. They are the only way to see a CI failure's trace
  and screenshots.
- **Sharding in CI** (`playwright-sharded.yml`): a matrix of 3 jobs, each
  `--shard=i/3 --reporter=blob`; each uploads its blob; a final job
  downloads all blobs and runs `merge-reports --reporter=html`.
  - `fail-fast: false`: one red shard must not cancel the others, or the
    merged report would miss their failures.
  - `if: ${{ !cancelled() }}` on the upload and the merge: they must run
    after a failure, but not after someone cancels the run.
  - Artifact names are unique per shard; the merge job collects them with
    `pattern: blob-report-*` and `merge-multiple: true`.
  - The three shards' totals add up to a plain run's - checked locally
    when this lesson was written: the merged report and one plain run both
    had 162 passed and the same skipped count (exercise 4 repeats it).
  - It costs three installs of dependencies and the browser, so it pays off
    only when the tests take longer than that. For 160 tests on 2 workers it
    does not: the workflow is a demonstration, which is why it runs on
    request only (and when its own file changes).
- A custom reporter (`slowest-reporter.ts`) is a class with methods that
  Playwright calls as the run goes: `onBegin`, `onTestEnd`, `onEnd`.
  `printsToStdio()` returning false means "I add to the output, I do not
  replace it".

## The calls

| Call | Notes |
|---|---|
| `npx playwright test --reporter=list,html` | reporters for one run |
| `reporter: [['html', { open: 'never' }], ['junit', { outputFile }]]` | in the config |
| `npx playwright show-report [folder]` | open an HTML report |
| `npx playwright test --shard=2/3 --reporter=blob` | a third of the suite, as raw results |
| `PLAYWRIGHT_BLOB_OUTPUT_DIR=dir` | where the blob goes (default `blob-report/`) |
| `npx playwright merge-reports --reporter=html ./blobs` | put the shards back together |
| `test.step('name', async () => {...})` | a foldable row in the report; can return a value |
| `testInfo.attach(name, { body, contentType })` | a file or text stored with the result |
| `testInfo.annotations` / `testInfo.tags` | notes and filters on the test |
| `forbidOnly: !!process.env.CI` | fail the run on a stray `test.only` |
| `actions/upload-artifact` with `if: always()` | keep the report of a red run |

## In Robot Framework

Robot writes `output.xml`, `log.html` and `report.html` on every run. In CI
you upload those, the same way. Sharding is `pabot` (`--processes`), and
`rebot` merges several `output.xml` files into one report - the role
`merge-reports` plays here. A JUnit file is `--xunit`.

## Interview question

**"What do you keep from a failed CI run?"** - The HTML report with the
trace, screenshots and attachments, uploaded with `if: always()`: that is
what lets you debug a failure without reproducing it.

**"How do you speed up a suite in CI?"** - First, workers on one machine;
then shards across machines, each writing a blob report, merged at the end.
Sharding has a fixed cost per machine (install, browser), so it only pays
for suites longer than that.

**"How do you keep the suite trustworthy?"** - No retries that hide
flakiness, `forbidOnly` on CI, tests independent of each other and of the
order (lesson 13), the failing run's evidence kept, and a flaky test fixed
or quarantined instead of re-run.
