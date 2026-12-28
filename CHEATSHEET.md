# Playwright cheat sheet

Grows with each lesson. Everything here is used in a test in this repo.

## Run (lesson 01)

```bash
npx playwright test                         # all tests
npx playwright test tests/02-locators       # one folder
npx playwright test -g "getByRole"          # by title
npx playwright test --headed                # see the browser
npx playwright test --ui                    # UI mode
npx playwright test --debug                 # step through with the inspector
npx playwright show-report                  # last HTML report
```

## A test (lesson 01)

```ts
import { expect, test } from '../../fixtures/site';

test('name', async ({ page }) => {
  await page.goto('/path');                      // relative to baseURL
  await expect(page).toHaveTitle('...');
  await expect(page).toHaveURL(/\/path$/);
  await test.step('a named step', async () => { /* ... */ });
});
```

## Locators (lesson 02)

```ts
page.getByRole('button', { name: 'Transfer' })        // first choice
page.getByRole('button', { name: 'Save', exact: true })
page.getByLabel('Amount')
page.getByPlaceholder('What is it for?')
page.getByText('Save', { exact: true })
page.getByTestId('transfer-submit')                    // data-testid
page.locator('#id .class [name="x"] tr:nth-child(2) button:not([disabled])')
page.locator('//td[text()="Ana Pop"]/following-sibling::td[1]')   // XPath

locator.filter({ hasText: 'Ion' })
locator.filter({ has: page.locator('button[disabled]') })
locator.getByRole('button')                             // chain = scope
locator.first() / .last() / .nth(1)                     // last resort
```

Priority: role > label > placeholder > text > test id > CSS > XPath.
More than one match on an action = strict-mode error: narrow the locator.

## Actions (lesson 03)

```ts
await locator.fill('text');                  // replace, no key events
await locator.pressSequentially('text');     // real keystrokes
await locator.clear();
await locator.press('Enter');
await page.keyboard.press('Control+K');
await locator.check(); await locator.uncheck(); await locator.setChecked(false);
await locator.click();
await locator.click({ button: 'right' });
await locator.click({ modifiers: ['Shift'] });
await locator.dblclick();
await locator.hover();
await locator.focus();
// { force: true } skips actionability checks - avoid
```

## Dropdowns and uploads (lesson 04)

```ts
// native <select>
await select.selectOption('eur');                     // value or label
await select.selectOption({ label: 'Euro (EUR)' });   // also { value }, { index }
await select.selectOption(['email', 'sms']);          // multiple; [] clears
select.locator('option:checked')                      // the selected option

// custom / searchable: like a user, and scope options to their listbox
await page.getByRole('button', { name: 'From account' }).click();
await page.getByRole('listbox', { name: 'Accounts' }).getByRole('option', { name: 'Savings account' }).click();

// uploads
await input.setInputFiles(path.join(__dirname, 'files', 'statement.csv'));
await input.setInputFiles({ name: 'a.csv', mimeType: 'text/csv', buffer: Buffer.from('...') });
await input.setInputFiles([]);                        // remove all
const chooser = page.waitForEvent('filechooser');     // before the click
await button.click();
await (await chooser).setFiles(path);
```

## Tables, pagination, date pickers (lesson 05)

```ts
// a row by its content, then inside it - never by index
const row = page.getByRole('row').filter({ hasText: 'Rent' });
page.getByRole('row').filter({ has: page.getByRole('cell', { name: 'Rent', exact: true }) });
await row.getByRole('button', { name: 'Cancel' }).click();
await expect(table.locator('tbody tr td:nth-child(2)')).toHaveText(['Salary', 'Rent']);
const values = await cells.allTextContents();        // no wait: assert a count first

// pagination: wait for the new page before reading it
await next.click();
await expect(page.locator('#page-info')).toHaveText('Page 2 of 5');
if (await next.isDisabled()) { /* last page */ }

// dates
await page.getByLabel('Departure').fill('2026-07-14');  // type="date": always yyyy-mm-dd
await birth.fill('15.08.1990'); await birth.press('Tab'); // blur fires change
await page.clock.setFixedTime(new Date('2026-03-15T10:00:00')); // before goto
await calendar.getByRole('button', { name: '3 July 2026', exact: true }).click();
```

## Frames, tabs, popups, contexts (lesson 07)

```ts
// frames: step inside, chain for nested ones
const payment = page.frameLocator('iframe[title="Payment"]');
const check = payment.frameLocator('iframe[title="Security check"]');
await check.getByLabel('SMS code').fill('123456');
page.getByTitle('Payment').contentFrame();             // same, from a locator

// a new tab or popup: wait first, click, then await
const tabPromise = context.waitForEvent('page');
await page.getByRole('link', { name: 'Read the terms' }).click();
const tab = await tabPromise;
const popupPromise = page.waitForEvent('popup');        // window.open

// two users at once
const other = await browser.newContext({ baseURL });
try { const p = await other.newPage(); /* ... */ } finally { await other.close(); }
```

## Assertions and Codegen (lesson 09)

```ts
await expect(locator).toHaveText('149.00 RON');        // web-first: retried
expect(await locator.textContent()).toBe('...');       // read once: too early
await expect(status).not.toHaveText('Pending');        // waits for it to change

await expect.poll(() => page.evaluate(() => window.count), { timeout: 3000 }).toBe(3);
await expect(async () => {                             // retry a block, actions included
  await refresh.click();
  await expect(status).toHaveText('Shipped', { timeout: 300 });
}).toPass({ intervals: [100, 200], timeout: 5000 });

await expect.soft(field).toHaveText('Premium');        // record, continue
expect(test.info().errors).toHaveLength(0);
```

```bash
npx playwright codegen http://127.0.0.1:3000/assertions   # record a draft
```

## Screenshots, video, Trace Viewer (lesson 10)

```ts
const shot = await page.screenshot({ fullPage: true });
await testInfo.attach('page', { body: shot, contentType: 'image/png' });
await chart.screenshot({ path: testInfo.outputPath('chart.png') });

await expect(chart).toHaveScreenshot('chart.png', { mask: [page.locator('#updated')] });

test.use({ video: 'on', trace: 'on' });               // top of the file, not in a describe
await test.step('show the savings bar', async () => { /* ... */ });
```

```bash
npx playwright test --update-snapshots               # write / rewrite baselines
npx playwright show-trace test-results/<test>/trace.zip
npm run report                                       # the HTML report
```

## Flaky tests (lesson 11)

```ts
await page.route((url) => url.searchParams.get('q') === 'ca', async (route) => {
  await new Promise((r) => setTimeout(r, 500));        // pin the bad timing
  await route.continue();                              // or route.abort() / route.fulfill({ json })
});
const late = page.waitForResponse((r) => r.url().includes('q=ca'));
await input.pressSequentially('cash');                 // one request per key; fill() sends one
await late;                                            // wait for the late one itself
await expect.poll(() => sent).toEqual(['c', 'ca', 'cas', 'cash']);
```

```bash
npx playwright test tests/11-flaky-tests --repeat-each=100 --workers=8   # find a flake
npx playwright test --fail-on-flaky-tests                               # if retries are on
```

## Hooks, annotations, tags (lesson 12)

```ts
test.beforeEach(async ({ page }) => { await page.goto('/login'); });   // around every test
test.beforeAll(async ({ browser }) => { /* no page here */ });          // per worker; never assume how many times
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) await testInfo.attach('url', { body: page.url() });
});
test.skip(browserName === 'webkit', 'reason');      // also test.fixme / test.fail / test.slow
test('t', { tag: ['@smoke', '@login'], annotation: { type: 'issue', description: 'url' } }, async () => {});
test.describe('login', { tag: '@login' }, () => { /* every test gets @login */ });
```

```bash
npx playwright test --grep @smoke                         # npm run test:smoke
npx playwright test --grep-invert @slow
npx playwright test --grep "(?=.*@login)(?=.*@smoke)"     # both tags
```

## Parallel execution (lesson 13)

```ts
test.describe.configure({ mode: 'serial' });          // in order, one worker, skip the rest on failure
test.beforeAll(async ({ browser, siteUrl }) => {      // a page shared by the serial group
  page = await browser.newPage({ baseURL: siteUrl });
});
testInfo.parallelIndex                                // slot 0..workers-1: unique among running tests
testInfo.workerIndex                                  // process number: only grows
```

```bash
npx playwright test --workers=1                       # one at a time
npx playwright test --shard=1/3                       # a third of the suite (also 2/3, 3/3)
```

## Data-driven tests (lesson 14)

```ts
const rows = JSON.parse(readFileSync(join(__dirname, 'data', 'logins.json'), 'utf8'));
for (const row of rows) {                             // one test per row, at collection time
  test(`login: ${row.id}`, async ({ page }) => { /* use row */ });   // unique title per row
}
```

```bash
npx playwright test tests/14-data-driven --list       # the tests the data produced
npx playwright test -g "csv: valid"                   # one row
```

## Storage state (lesson 15)

```ts
const state = await context.storageState();                    // { cookies, origins }
await context.storageState({ path: 'state.json' });            // also writes it - a credential, never commit
const ctx = await browser.newContext({ storageState: state }); // starts logged in
test.use({ storageState: { cookies: [], origins: [] } });      // logged out again
// per worker, as in tests/15-storage-state/auth.ts:
storageState: async ({ workerStorageState }, use) => { await use(workerStorageState); },
```

## API testing (lesson 17)

```ts
const response = await request.get('/api/search', { params: { q: 'cash' } });
await expect(response).toBeOK();                                   // resolves on 404 too - check it
expect(await response.json()).toEqual({ q: 'cash', results: [...] });
await request.post('/login', { form: { username, password }, maxRedirects: 0 });  // see the 303 itself
await request.fetch('/api/search', { method: 'DELETE' });
await page.request.post('/login', { form: {...} });                 // shares the page's cookies
await page.route('**/api/search?*', (route) => route.fulfill({ json: { results: [] } }));  // mock
```

## CI and reports (lesson 18)

```ts
await test.step('log in', async () => { /* a foldable row in the report; can return a value */ });
await testInfo.attach('response', { body: JSON.stringify(data), contentType: 'application/json' });
forbidOnly: !!process.env.CI,                         // config: a stray test.only fails the CI run
```

```bash
npx playwright test --shard=2/3 --reporter=blob       # a third of the suite, raw results (blob-report/)
npx playwright merge-reports --reporter=html ./all-blob-reports   # the shards, back in one report
npx playwright test --reporter=list,./path/to/reporter.ts         # add a custom reporter
npx playwright show-report                            # open playwright-report/
```

## Cross-browser (lesson 19)

```ts
projects: [
  { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: /19-cross-browser[\\/].*\.spec\.ts$/ },
  { name: 'mobile-safari', use: { ...devices['iPhone 14'] } },     // webkit engine, small viewport, touch
],
test.skip(browserName === 'webkit', 'reason');       // browserName = the engine; isMobile / hasTouch from the profile
await locator.tap();                                 // a touch (needs hasTouch)
await page.setViewportSize({ width: 500, height: 800 });   // a breakpoint check on any browser
```

```bash
npx playwright test --project=firefox                 # one browser
npx playwright install --with-deps chromium firefox webkit   # CI
```

## Accessibility (lesson 20)

```ts
import AxeBuilder from '@axe-core/playwright';
const results = await new AxeBuilder({ page }).analyze();
expect(results.violations).toEqual([]);                         // ids: image-alt, label, button-name, color-contrast
await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).include('form').disableRules(['region']).analyze();
results.violations[0].nodes[0].target                            // CSS path of the failing element
```

Axe finds only what a machine can decide; also check Tab order with `page.keyboard.press('Tab')` + `toBeFocused()`.

## Network mocking (lesson 21)

```ts
await page.route('**/api/x?*', (r) => r.fulfill({ status: 200, json: { results: [] } }), { times: 1 });
const res = await route.fetch(); await route.fulfill({ response: res, json: changed });
await route.continue({ headers }); await route.abort('internetdisconnected'); await route.fallback();
const sent = page.waitForRequest('**/api/x?*'); // before the action
```

## Emulation (lesson 22)

```ts
test.use({ locale: 'de-DE', timezoneId: 'Europe/Berlin', geolocation: { latitude: 44.4, longitude: 26.1 }, permissions: ['geolocation'] });
await context.setGeolocation({ latitude: 46.7, longitude: 23.6 }); await context.setOffline(true);
await page.emulateMedia({ colorScheme: 'dark' });
```

## Custom matchers and ARIA snapshots (lesson 23)

```ts
export const expect = base.extend({ toBeSorted(received: string[]) { return { pass, name: 'toBeSorted', message: () => '...' }; } });
await expect(page.getByRole('main')).toMatchAriaSnapshot(`- heading "Newsletter" [level=1]`);
await expect(locator).toHaveAccessibleName('Subscribe');
```

## Page events (lesson 24)

```ts
page.on('console', (m) => m.type() === 'error' && errors.push(m.text())); page.on('pageerror', (e) => ...);
const d = page.waitForEvent('download'); await button.click(); await (await d).path();
await page.addLocatorHandler(banner, async () => await close.click());
await page.addInitScript(() => localStorage.setItem('theme', 'dark')); // before goto
```

## WebSockets (lesson 25)

```ts
await page.routeWebSocket('**/ws/prices', (ws) => { ws.onMessage((m) => ws.send('...')); }); // before goto
ws.send(data); ws.close(); ws.connectToServer();
```

## Fixture options (lesson 26)

```ts
account: [{ username: 'u', password: 'p' }, { option: true }],   // test.use({ account }) overrides
pageErrors: [async ({ page }, use) => { /* setup */ await use(errors); /* teardown */ }, { auto: true }],
```

## Assertions used so far

```ts
await expect(locator).toBeVisible() / .toBeHidden() / .toBeAttached()
await expect(locator).toBeEnabled() / .toBeDisabled() / .toBeChecked() / .toBeFocused()
await expect(locator).toHaveText('x') / .toHaveText(['a', 'b']) / .toContainText('x')
await expect(locator).toHaveValue('x') / .toHaveAttribute('href', '/x') / .toHaveCount(3)
await expect(select).toHaveValues(['email', 'sms'])
await expect(locator).not.toBeChecked()
```
