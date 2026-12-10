# 14 - Data-driven tests: JSON, CSV, Excel

## The idea

- A `for` loop around `test()` makes **one test per row**. The loop runs at
  collection time, so each row becomes a real test: its own title, result,
  retry and trace, and with `fullyParallel` it can run in any worker. A loop
  *inside* one test would stop at the first bad row and report one failure
  for all of them.
- Every title must be unique - Playwright refuses duplicates - so each row
  carries an `id` that goes into the title.
- Collection is synchronous: the data has to be read with `readFileSync`
  (or a JSON import) before the loop, not awaited. Paths are built from
  `__dirname`, so the run works from any folder.
- The reader validates every row and throws: a missing field or a repeated
  id stops the run at collection with the file and line in the message. One
  test checks the data's **coverage** - a success and each failure - because
  a file that loses rows still passes, with fewer tests.
- **JSON** keeps types and is easy to validate. **CSV** is what people edit
  in a spreadsheet; its traps are commas, quotes and spaces inside fields
  (`data/logins.csv` has one of each). **Excel** needs a library (`exceljs`,
  SheetJS) and an async read, so it is read in `beforeAll` or converted to
  CSV/JSON first - usually the simpler choice; this repo has no Excel
  dependency on purpose.

## The calls

| Call | Notes |
|---|---|
| `for (const row of rows) test(\`x: ${row.id}\`, ...)` | one test per row; the id keeps titles unique |
| `JSON.parse(readFileSync(join(__dirname, 'data', 'x.json'), 'utf8'))` | synchronous, relative to the test file |
| `parseCsv(text)` in `data.ts` | RFC 4180: quoted fields, doubled quotes, spaces kept |
| `test.describe('json', () => { for ... })` | group the rows of one source |
| `npx playwright test tests/14-data-driven --list` | see the tests the data produced |
| `npx playwright test -g "csv: valid"` | run one row |

## In Robot Framework

Robot's data-driven style is a **test template**: `Test Template  Login
With` and one row of arguments per test case in a table. Rows from files
come from the **DataDriver** library (`Library  DataDriver  logins.csv`),
which also reads `.xlsx` files once its Excel extra is installed - the same
trade-off as here: Excel always costs a dependency. The test names come from
the CSV's `*** Test Cases ***` column, like the `id` here.

## Interview question

**"How do you do data-driven testing in Playwright?"** - A loop over the
rows around `test()`, data read synchronously before the loop, a unique id
in each title. Each row is its own test, so it is reported, retried and run
in parallel on its own.

**"Where should test data live?"** - In files next to the tests when it is
static and readable (JSON, CSV), validated when read; generated in the test
(or a fixture) when it must be unique per run - see lesson 13's
`parallelIndex`.

**"Why not loop inside one test?"** - The first failing row stops the rest,
the report shows one result for all rows, and the rows cannot run in
parallel. (`expect.soft` helps with the first problem, not the others.)
