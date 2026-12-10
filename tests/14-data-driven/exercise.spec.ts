/**
 * Lesson 14 - exercises. Page: /login
 * Change test.fixme( to test( when you start.
 */
import { expect, test } from '../../fixtures/site';
import { loginsFromCsv, parseCsv } from './data';

test.fixme('exercise 1: a row of your own', async () => {
  // Add a row to data/logins.csv: a valid username with a password that has
  // a line break inside quotes. Run the lesson, find your new test in the
  // list (npx playwright test tests/14-data-driven --list) and write in this
  // comment what the site answered.
});

test.fixme('exercise 2: break the data on purpose', async () => {
  // In a copy of logins.csv, (a) leave out one field on a line, (b) use the
  // same id twice, (c) leave a quote open. Point loginsFromCsv at the copy
  // and write in this comment the message each one gives - and whether any
  // test ran.
  void loginsFromCsv;
});

test.fixme('exercise 3: test the parser on the edge cases', async () => {
  // parseCsv is plain code: no page needed. Assert what it returns for
  //   - an empty field between two commas: 'a,,b'
  //   - a file with no line break at the end
  //   - a file that ends with a line break (is there an empty last row?)
  void parseCsv;
  void expect;
});

test.fixme('exercise 4: data for another page', async ({ page }) => {
  // Make data/searches.json with rows { id, query, expectedCount } for the
  // search page of lesson 11 (/search), a reader for it in data.ts, and one
  // test per row. Remember the id: test titles must be unique.
  void page;
});

test.fixme('exercise 5: Excel, as a decision', async () => {
  // Excel files need a library (exceljs or SheetJS); this repo has none on
  // purpose. Write in this comment what you would gain and lose by adding
  // one, and how you would test the data without it (hint: who exports the
  // .xlsx, and could they export CSV?). If you do add exceljs, read the first
  // sheet with workbook.xlsx.readFile() in a beforeAll - why can a loop
  // around test() not await it?
});
