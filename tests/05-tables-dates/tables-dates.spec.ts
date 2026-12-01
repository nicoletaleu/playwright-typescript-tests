/**
 * Lesson 05 - tables, pagination, date pickers.
 *
 * A table is rows of cells, and a test nearly always wants one row: "the row
 * whose description is Rent". Find the row by its content with `filter`, then
 * work inside it - never by a row number, which changes with every new row.
 *
 * A paginated table has only the current page in the DOM. To find something
 * on any page: look on this page, click Next, wait for the page to change,
 * look again - until it is found or Next is disabled.
 *
 * A date picker is one of three things, like a dropdown in lesson 04:
 * - <input type="date">: `fill('yyyy-mm-dd')`, whatever the display format;
 * - a text field with a format: `fill` in that format, then trigger `change`;
 * - a calendar of buttons: click it open, move to the month, click the day.
 *   It opens on today, so the test fixes "today" with `page.clock`.
 *
 * Pages: /tables and /datepickers.
 *
 * Run only this lesson:  npx playwright test tests/05-tables-dates
 */
import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../../fixtures/site';

test.describe('reading a table', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tables');
  });

  test('rows, cells and the whole table at once', async ({ page }) => {
    const table = page.getByRole('table', { name: 'Transactions' });
    // thead has a row too: count the body rows only.
    const rows = table.locator('tbody tr');
    await expect(rows).toHaveCount(5);

    // A whole column, in order, in one web-first assertion.
    await expect(rows.locator('td:nth-child(2)')).toHaveText([
      'Salary',
      'Rent',
      'Electricity bill',
      'Groceries',
      'Transfer to savings',
    ]);

    // The headers, so a renamed or moved column fails here and not later.
    await expect(table.getByRole('columnheader')).toHaveText(['Date', 'Description', 'Amount', 'Status', 'Action']);
  });

  test('find a row by its content, then read inside it', async ({ page }) => {
    // filter({ hasText }) keeps the rows containing the text anywhere.
    // `has` with a cell is stricter: the description must be the whole cell.
    const rent = page
      .getByRole('row')
      .filter({ has: page.getByRole('cell', { name: 'Rent', exact: true }) });

    await expect(rent).toHaveCount(1);
    await expect(rent.getByRole('cell').nth(2)).toHaveText('-1800.00');
    await expect(rent).toHaveAttribute('data-id', 'tx-102');
  });

  test('text for people, attributes for tests', async ({ page }) => {
    const electricity = page.getByRole('row').filter({ hasText: 'Electricity bill' });
    const status = electricity.locator('.status');

    await expect(status).toHaveText('Pending');
    // The attribute survives a reworded label ("Pending" -> "Awaiting").
    await expect(status).toHaveAttribute('data-status', 'pending');

    // Reading a value into a variable is for computing with it, not for
    // asserting - getAttribute does not retry, expect(...) does.
    const id = await electricity.getAttribute('data-id');
    expect(id).toBe('tx-103');
  });

  test('act on one row: the button in the right row', async ({ page }) => {
    // Two rows have a Cancel button; page.getByRole('button', { name: 'Cancel' })
    // would fail strict mode. Scope it to the row.
    const transfer = page.getByRole('row').filter({ hasText: 'Transfer to savings' });
    await transfer.getByRole('button', { name: 'Cancel' }).click();

    await expect(transfer.locator('.status')).toHaveAttribute('data-status', 'cancelled');
    await expect(transfer.getByRole('button')).toHaveCount(0);
    await expect(page.locator('#log')).toHaveText('cancelled: tx-105');

    // The other pending row was not touched.
    await expect(
      page.getByRole('row').filter({ hasText: 'Electricity bill' }).locator('.status'),
    ).toHaveAttribute('data-status', 'pending');
  });

  test('compute over the rows: allTextContents', async ({ page }) => {
    // When the check is arithmetic, read the values once and compute.
    // allTextContents does not wait, so first wait for the rows to be there.
    const amounts = page.locator('#transactions td.amount');
    await expect(amounts).toHaveCount(5);

    const total = (await amounts.allTextContents()).map(Number).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(4500 - 1800 - 212.4 - 356.15 - 1000, 2);
  });
});

test.describe('pagination', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tables');
  });

  test('Next waits for the new page, not for a timeout', async ({ page }) => {
    const info = page.locator('#page-info');
    await expect(info).toHaveText('Page 1 of 5');
    await expect(page.getByRole('button', { name: 'Previous' })).toBeDisabled();

    await page.getByRole('button', { name: 'Next' }).click();
    // The page arrives 150 ms after the click. Asserting on the page number
    // waits for exactly that; reading the rows straight away would read page 1.
    await expect(info).toHaveText('Page 2 of 5');
    await expect(page.locator('#customers tbody tr').first()).toContainText('C-006');
  });

  test('find a customer on whichever page it is', async ({ page }) => {
    const row = await findCustomer(page, 'Roxana Voicu');
    await expect(row.getByRole('cell').first()).toHaveText('C-019');
    await expect(page.locator('#page-info')).toHaveText('Page 4 of 5');
  });

  test('every row on every page', async ({ page }) => {
    const names: string[] = [];
    const next = page.getByRole('button', { name: 'Next' });
    for (let n = 1; ; n++) {
      await expect(page.locator('#page-info')).toHaveText(`Page ${n} of 5`);
      names.push(...(await page.locator('#customers tbody td:nth-child(2)').allTextContents()));
      if (await next.isDisabled()) break;
      await next.click();
    }
    expect(names).toHaveLength(23);
    expect(new Set(names).size).toBe(23); // no page read twice
    expect(names.at(-1)).toBe('Monica Badea');
  });
});

/**
 * Looks on the current page, then on each next one. Waits for the page number
 * to change after every click, so it never reads the old rows twice.
 */
async function findCustomer(page: Page, name: string): Promise<Locator> {
  const info = page.locator('#page-info');
  const next = page.getByRole('button', { name: 'Next' });
  const row = page.locator('#customers tbody tr').filter({ hasText: name });

  for (;;) {
    if ((await row.count()) > 0) return row;
    if (await next.isDisabled()) throw new Error(`${name} is on no page`);
    const before = await info.textContent();
    await next.click();
    await expect(info).not.toHaveText(before ?? '');
  }
}

test.describe('date pickers', () => {
  test('native <input type="date">: fill takes yyyy-mm-dd', async ({ page }) => {
    await page.goto('/datepickers');
    const departure = page.getByLabel('Departure');

    // The browser may show 14.07.2026 or 7/14/2026; the value is ISO either way.
    await departure.fill('2026-07-14');
    await expect(departure).toHaveValue('2026-07-14');
    await expect(page.locator('#log')).toHaveText('departure: 2026-07-14');
  });

  test('a text date: fill in its format, and the page validates it', async ({ page }) => {
    await page.goto('/datepickers');
    const birth = page.getByLabel('Birth date');

    // The page checks on `change`, which fires when the field loses focus.
    // fill alone does not blur; pressing Tab does, like a user.
    await birth.fill('30.02.1990');
    await birth.press('Tab');
    await expect(page.getByRole('alert')).toHaveText('Use the format dd.mm.yyyy');
    await expect(birth).toHaveAttribute('aria-invalid', 'true');

    await birth.fill('15.08.1990');
    await birth.press('Tab');
    await expect(page.getByRole('alert')).toBeHidden();
    await expect(page.locator('#log')).toHaveText('birth: 1990-08-15');
  });

  test('a calendar: fix today, move to the month, click the day', async ({ page }) => {
    // The calendar opens on today's month and disables the past. Without a
    // fixed clock this test would break on the first day of every month.
    await page.clock.setFixedTime(new Date('2026-03-15T10:00:00'));
    await page.goto('/datepickers');

    await page.getByRole('button', { name: 'Choose return date' }).click();
    const calendar = page.getByRole('dialog', { name: 'Choose a date' });
    await expect(calendar.locator('#month')).toHaveText('March 2026');

    // The past is disabled, today is not.
    await expect(calendar.getByRole('button', { name: '14 March 2026' })).toBeDisabled();
    await expect(calendar.getByRole('button', { name: '15 March 2026' })).toBeEnabled();

    await pickDate(page, 2026, 'July', 3);
    await expect(page.getByLabel('Return date')).toHaveValue('2026-07-03');
    await expect(calendar).toBeHidden();
  });
});

/** Clicks Next month until the header shows the month, then the day. */
async function pickDate(page: Page, year: number, month: string, day: number): Promise<void> {
  const calendar = page.getByRole('dialog', { name: 'Choose a date' });
  const header = calendar.locator('#month');
  for (let i = 0; i < 24 && (await header.textContent()) !== `${month} ${year}`; i++) {
    await calendar.getByRole('button', { name: 'Next month' }).click();
  }
  await expect(header).toHaveText(`${month} ${year}`);
  // The aria-label holds the whole date, so "3" never matches "13" or "23".
  await calendar.getByRole('button', { name: `${day} ${month} ${year}`, exact: true }).click();
}
