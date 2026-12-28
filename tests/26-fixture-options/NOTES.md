# 26 - Fixture options and automatic fixtures

## The idea

| Kind | Declared as | Runs |
|---|---|---|
| plain | `name: async ({}, use) => {}` | when a test names it |
| automatic | `[fn, { auto: true }]` | for every test that uses this `test` |
| option | `[default, { option: true }]` | a value: `test.use` or a project sets it |

- Code before `use()` is setup, code after it is teardown, and teardown runs
  even when the test fails.
- A failing `expect` in teardown fails the test.
- Prefer a fixture to `beforeEach` when only some tests need the step, or when
  several files share it.

## Running it

| Command | What it does |
|---|---|
| `npx playwright test tests/26-fixture-options` | this lesson |
