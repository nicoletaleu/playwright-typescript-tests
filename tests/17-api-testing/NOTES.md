# 17 - API testing with Playwright: the `request` fixture

## The idea

- **`request`** is an `APIRequestContext`: an HTTP client with the test's
  `baseURL`, no browser. It tests the server's **contract** - status codes,
  headers, JSON - in milliseconds, and it can check what a browser hides: a
  303 redirect, its `Location`, its `Set-Cookie` (`maxRedirects: 0`).
- It has **its own cookie jar**, kept between calls in one test.
  **`page.request`** shares the cookies of the page's browser context, so an
  API call can set up state for the UI - log in with one POST instead of the
  form (lesson 15 then saves that state to a file).
- A response is **not an assertion**: `request.get()` resolves for 404 and
  500 too. Check `await expect(response).toBeOK()` (any 2xx) or the status.
- **API + UI together**: compare what the page shows with what the API
  returns for the same input - each checks the other.
- **Mocking**: `page.route()` answers the browser's requests itself - for
  errors, empty lists, slow answers the real server will not give on
  demand. It changes only the page's traffic, not `request`/`page.request`.
- A test that cannot fail tests nothing: every test here was checked by
  breaking the server on purpose (see the PR). One idea - a path-traversal
  check - was dropped because the HTTP client normalises `%2e%2e` to `..`
  before sending, so the request never reached the code under test.

## The calls

| Call | Notes |
|---|---|
| `request.get(url, { params: { q } })` | params are URL-encoded for you |
| `request.post(url, { form: {...} })` / `{ data: {...} }` | form body / JSON body |
| `request.fetch(url, { method: 'PUT' })` | any method |
| `{ maxRedirects: 0 }` | stop at the redirect, to check it |
| `response.status()` / `.ok()` / `.headers()` / `.headersArray()` | `headersArray()` keeps repeated headers like `Set-Cookie` apart |
| `await response.json()` / `.text()` | the body |
| `await expect(response).toBeOK()` | 2xx, with the body in the error message |
| `page.request.post(...)` | shares the page's cookies |
| `playwright.request.newContext({ baseURL })` | a separate client; `dispose()` it |
| `page.route(pattern, (route) => route.fulfill({ json }))` | mock the page's request |

## In Robot Framework

**RequestsLibrary**: `Create Session  site  ${URL}`, then `GET On Session`,
`POST On Session  data=...`, `Status Should Be  303`, `allow_redirects=False`
for the redirect itself. The response is a Python `requests` object -
`${resp.json()}`, `${resp.headers}`. Sharing cookies with the browser needs
a manual copy (`Get Cookies` -> session headers); Playwright's `page.request`
does it by design.

## Interview question

**"Why test the API when you have UI tests?"** - It is faster, more precise
(status, headers, the exact JSON) and isolates where a bug is: if the API
is right and the page is wrong, it is the front end.

**"How do you use the API in UI tests?"** - For set-up and checks around the
UI: log in or create data through the API, drive only the part under test
through the page, compare the page with the API's answer.

**"When do you mock the API?"** - For states the real server will not give
on demand (errors, empty results, slow answers), and to test the front end
alone. Never as the only test: a mock can drift from the real contract.
