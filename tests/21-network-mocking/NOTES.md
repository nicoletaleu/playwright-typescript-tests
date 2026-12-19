# 21 - Network mocking with page.route

## The idea

`page.route(pattern, handler)` intercepts the browser's requests. The handler
must end each one with exactly one of:

| Call | Effect | Use it for |
|---|---|---|
| `route.fulfill({ status, json, body })` | the test is the server | empty list, 500, data you cannot create |
| `route.fetch()` then `fulfill({ response, json })` | real answer, edited | one odd record among real ones |
| `route.continue({ url, headers, postData })` | real server, changed request | a header, a parameter |
| `route.abort('internetdisconnected')` | no answer | offline and error handling |
| `route.fallback()` | pass to the previous handler | layered mocks |

- **Register before the action** that sends the request. The same goes for
  `waitForRequest` / `waitForResponse`.
- The **last** registered handler runs first. `{ times: 1 }` removes a handler
  after one use; `page.unroute(pattern)` removes it by hand.
- `page.route` covers one page; `context.route` covers popups too.
- Requests handled by a **service worker** are not seen: set
  `serviceWorkers: 'block'` in the context if mocks seem ignored.
- **The price of a mock:** the test no longer checks the real server. It stays
  green when the API renames a field. Keep a few unmocked tests, and check the
  contract with API tests (lesson 17).

## Running it

| Command | What it does |
|---|---|
| `npx playwright test tests/21-network-mocking` | this lesson |
