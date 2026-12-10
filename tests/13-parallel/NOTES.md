# 13 - Parallel execution: workers, serial mode, sharding

## The idea

- **Workers** are separate Node processes, each with its own browser. The
  default count is half the CPU cores; `--workers=4` or `workers` in the
  config sets it. Locally this repo gets 6, GitHub's runner 2.
- **`fullyParallel: true`** (this repo) makes every test its own job, taken
  by whichever worker is free. Without it, a file's tests stay together in
  one worker, in order. Either way each test gets its own browser context, so
  cookies and storage never leak between tests.
- **Serial mode** - `test.describe.configure({ mode: 'serial' })` - puts one
  describe back into a single job: in order, in one worker, and the first
  failure skips the rest. Use it only for steps that truly depend on each
  other; everything else should be independent.
- **Sharding** - `--shard=2/3` - runs one third of the tests. Three machines
  with `1/3`, `2/3`, `3/3` run the whole suite together; lesson 18 does it
  in CI and merges the reports. Same rule as workers: no test may depend on
  another having run.

What has to be unique per worker - a port, a user on a shared database, a
file on disk - is built from `testInfo.parallelIndex` (the slot,
`0..workers-1`) or provided by a worker-scoped fixture. This repo's site is
one: `fixtures/site.ts` starts a server per worker on port 0.

## The calls

| Call | Notes |
|---|---|
| `npx playwright test --workers=4` / `workers: 4` in the config | `--workers=1` runs everything one by one |
| `fullyParallel: true` | every test is a job; also `test.describe.configure({ mode: 'parallel' })` per describe |
| `test.describe.configure({ mode: 'serial' })` | in order, one worker, skip the rest on failure |
| `testInfo.parallelIndex` / `testInfo.workerIndex` | slot (reused) / process (only grows) |
| `testInfo.config.workers` | how many workers this run has |
| `browser.newPage({ baseURL })` in `beforeAll` | a page shared by a serial group; close it in `afterAll` |
| `npx playwright test --shard=1/3` | one third of the suite |

## In Robot Framework

Robot itself runs one test at a time; parallel is **pabot**:
`pabot --processes 4 tests/` (by suite) or `--testlevelsplit` (by test, like
`fullyParallel`). A suite that must not be split stays together by default.
Sharding across machines needs pabot's `--processes` per machine plus
`rebot` to merge the output - which is what Playwright's `--shard` and
`merge-reports` do.

## Interview question

**"How do you make tests safe to run in parallel?"** - Each test builds its
own data and state (Playwright gives each its own context); anything shared
is unique per worker (`parallelIndex`, a worker fixture); no test relies on
another one's result or order.

**"When would you use serial mode?"** - Rarely: a multi-step flow where each
step needs the previous one's state and splitting it would cost more than it
saves. Most of the time, a fixture or a beforeEach that builds the state is
better, because then each test can run alone.

**"What is sharding?"** - Splitting the suite across machines
(`--shard=i/n`), each running part of it in parallel, then merging the
reports. It shortens CI time when one machine's workers are not enough.
