/**
 * Lesson 17 - API testing with Playwright: the `request` fixture.
 *
 * - `request` is an HTTP client (APIRequestContext) with the same baseURL as
 *   the page and no browser at all: a test of the server's contract - status,
 *   headers, JSON - that runs in milliseconds.
 * - It keeps its own cookie jar. `page.request` is the other one: it shares
 *   the cookies of the page's browser context, so an API call can set up
 *   state (log in) for the UI that follows.
 * - Responses are not assertions: request.get() resolves for a 404 or a 500
 *   too. Check `expect(response).toBeOK()` or the status yourself.
 *
 * Endpoints: GET /api/search?q=, POST /login (a form), GET /secure.
 * Run only this lesson:  npx playwright test tests/17-api-testing
 */
import { expect, test } from '../../fixtures/site';

test.describe('GET /api/search', () => {
  test('answers 200 with JSON', async ({ request }) => {
    const response = await request.get('/api/search', { params: { q: 'cash' } });
    await expect(response).toBeOK(); // any 2xx
    expect(response.headers()['content-type']).toBe('application/json; charset=utf-8');
    expect(await response.json()).toEqual({ q: 'cash', results: ['Cash withdrawal', 'Cashback'] });
  });

  test('matches the start of a name, case ignored', async ({ request }) => {
    const { q, results } = await (await request.get('/api/search', { params: { q: 'CAF' } })).json();
    // The server lower-cases the query before it answers - and says so.
    expect(q).toBe('caf');
    expect(results).toEqual(['Cafe Central', 'Cafeteria']);
    for (const name of results as string[]) expect(name.toLowerCase().startsWith('caf')).toBe(true);
  });

  test('an empty or unknown query is an empty list, not an error', async ({ request }) => {
    // params encodes the value: a space or & cannot break the URL.
    for (const q of ['', 'zzz', 'cash & carry']) {
      const response = await request.get('/api/search', { params: { q } });
      expect(response.status(), `q=${JSON.stringify(q)}`).toBe(200);
      expect((await response.json()).results).toEqual([]);
    }
  });
});

test.describe('status codes the server owes us', () => {
  test('a page that does not exist is 404', async ({ request }) => {
    const response = await request.get('/no-such-page');
    expect(response.ok()).toBe(false); // resolved, not thrown
    expect(response.status()).toBe(404);
  });

  test('/secure without a session is a redirect to /login', async ({ request }) => {
    // The browser would just land on the login page; the API test sees the
    // rule itself: 303, where to, and the flash message as a cookie.
    const response = await request.get('/secure', { maxRedirects: 0 });
    expect(response.status()).toBe(303);
    expect(response.headers()['location']).toBe('/login');
    expect(response.headers()['set-cookie']).toContain(
      `flash=${encodeURIComponent('You must login to view the secure area!')}`,
    );
  });

  test('only GET and the login POST are allowed', async ({ request }) => {
    for (const method of ['PUT', 'DELETE', 'PATCH']) {
      const response = await request.fetch('/api/search', { method });
      expect(response.status(), method).toBe(405);
    }
  });
});

test.describe('POST /login', () => {
  test('valid credentials: 303 to /secure, with a session cookie', async ({ request }) => {
    // maxRedirects: 0 stops at the redirect itself, so its status, Location
    // and Set-Cookie can be checked - a browser would follow it silently.
    const response = await request.post('/login', {
      form: { username: 'tomsmith', password: 'SuperSecretPassword!' },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(303);
    expect(response.headers()['location']).toBe('/secure');
    const cookies = response.headersArray().filter((h) => h.name.toLowerCase() === 'set-cookie').map((h) => h.value);
    expect(cookies).toContain('session=tomsmith; Path=/');
  });

  test('a wrong password: back to /login, and no session', async ({ request }) => {
    const response = await request.post('/login', {
      form: { username: 'tomsmith', password: 'wrong' },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(303);
    expect(response.headers()['location']).toBe('/login');
    expect(response.headers()['set-cookie']).not.toContain('session=');
  });

  test('the request context keeps its cookies between calls', async ({ request }) => {
    // Redirects followed (the default): the 303 lands on /secure, and the
    // session cookie stays in this context's jar for the next call.
    const login = await request.post('/login', { form: { username: 'tomsmith', password: 'SuperSecretPassword!' } });
    expect(login.url()).toMatch(/\/secure$/);
    const secure = await request.get('/secure');
    expect(await secure.text()).toContain('<h2>Secure Area</h2>');
    expect((await request.storageState()).cookies.map((c) => c.name)).toContain('session');
  });
});

test.describe('API and UI together', () => {
  test('log in through the API, then use the page', async ({ page }) => {
    // page.request shares the page's cookies: one POST instead of filling
    // the form. Lesson 15 saved this state to a file; here it is just made.
    await page.request.post('/login', { form: { username: 'tomsmith', password: 'SuperSecretPassword!' } });
    await page.goto('/secure');
    await expect(page.getByRole('heading', { name: 'Secure Area' })).toBeVisible();
  });

  test('the page shows what the API returns', async ({ page }) => {
    // The UI and the API checked against each other: the list on screen is
    // the API's answer for the same query, in the same order. ?safe=1 is the
    // race-free page from lesson 11.
    await page.goto('/search?safe=1');
    await page.getByLabel('Search').fill('ca');
    const expected = (await (await page.request.get('/api/search', { params: { q: 'ca' } })).json()).results;
    await expect(page.getByRole('list', { name: 'Results' }).getByRole('listitem')).toHaveText(expected);
  });

  test('a mocked API: the UI with an answer the server never gives', async ({ page }) => {
    // page.route() answers the browser's request itself - for states that
    // are hard to make on the real server. It changes only this page's
    // traffic: page.request and the request fixture still reach the server.
    await page.route('**/api/search?*', (route) => route.fulfill({ json: { q: 'x', results: ['Only in the mock'] } }));
    await page.goto('/search?safe=1');
    await page.getByLabel('Search').fill('x');
    await expect(page.getByRole('listitem')).toHaveText(['Only in the mock']);
  });
});
