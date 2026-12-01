# 05 - Tables, pagination, date pickers

## The idea

**A table:** find the row by what is in it, then work inside the row.
`getByRole('row').filter({ hasText: 'Rent' })` keeps working when a row is
added above it; `nth(1)` does not. Assert a whole column with one
`toHaveText([...])`. Prefer an attribute (`data-status`, `data-id`) over the
visible wording when the wording can change.

**Pagination:** only the current page is in the DOM. Loop: look here, click
Next, **wait for the page number to change**, look again; stop when Next is
disabled. Reading rows straight after the click reads the old page.

**Date pickers** - first find out what it is, as with dropdowns:

- `<input type="date">` - `fill('2026-07-14')`. The value is always
  `yyyy-mm-dd`, whatever the browser displays.
- a text field - `fill` in its own format, then `press('Tab')` so `change`
  fires and the page validates it.
- a calendar of buttons - open it, click Next month until the header is the
  month, click the day by its full label. It opens on *today*, so fix today
  with `page.clock.setFixedTime(...)` before `goto`.

## The calls

| Call | Notes |
|---|---|
| `getByRole('row').filter({ hasText })` | the row containing the text anywhere |
| `filter({ has: getByRole('cell', { name, exact: true }) })` | the cell must be the whole text |
| `row.getByRole('cell').nth(2)` | a cell inside a row you already found by content |
| `expect(rows.locator('td:nth-child(2)')).toHaveText([...])` | a whole column, in order |
| `expect(rows).toHaveCount(5)` | count body rows: `tbody tr`, not every `row` |
| `locator.allTextContents()` | no waiting - for computing (sums), after a waiting assertion |
| `getAttribute('data-id')` | no retry; assert with `toHaveAttribute` instead |
| `expect(info).not.toHaveText(before)` | wait for a page change you cannot name in advance |
| `next.isDisabled()` | the loop's stop condition |
| `page.clock.setFixedTime(new Date(...))` | "today" for the page; call it before `goto` |

## In Robot Framework

Browser library: `Get Table Row Index` / `Get Table Cell Element`, or a row by
XPath `//tr[td[normalize-space()='Rent']]` - the same "row by content" idea.
`Get Text` + `Should Be Equal` instead of `toHaveText`. A pagination loop is
`WHILE` with `Get Element States` for the disabled Next. There is no clock
control in the library; the usual workaround is computing the expected month
from `Get Current Date`, which makes the test depend on when it runs.

## Interview question

**"How do you click a button in a specific row of a table?"** - Find the row
by unique content (`filter({ hasText })` or a cell with `has`), then
`row.getByRole('button', ...)`. Never by index: rows move.

**"How do you test a date picker that depends on today's date?"** - Fix the
clock (`page.clock`), so the test sees the same month every day it runs.
Otherwise it passes in March and fails in April.
