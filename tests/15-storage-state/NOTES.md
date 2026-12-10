# 15 - Storage state: log in once, reuse the session

## The idea

- A logged-in browser is state: **cookies**, plus **localStorage per
  origin**. `context.storageState()` returns it as JSON (or writes it with
  `{ path }`); `browser.newContext({ storageState })` - or the
  `storageState` option for the `page` fixture - starts a context with it.
- That replaces the login form in every test that is not *about* logging
  in: faster, and a broken login page fails the login tests instead of all
  of them. Session storage (`sessionStorage`) is not saved; neither is
  IndexedDB unless you ask (`storageState({ indexedDB: true })`).
- Each test still gets its **own context**. Only the starting state is
  shared, so a test that changes cookies changes only its own copy - but if
  logout or a password change ends the session **on the server**, every
  test sharing the file is logged out. Such tests get their own account.
- **Cookies belong to a host, localStorage to an origin.** A cookie for
  `127.0.0.1` is sent to every port; `localStorage` saved on
  `127.0.0.1:5001` is not there on `:5002` (`storage-state.spec.ts` shows
  both).
- Two common set-ups:
  - **Setup project** (Playwright's docs): `auth.setup.ts` logs in once per
    run and writes `playwright/.auth/user.json`; other projects declare
    `dependencies: ['setup']` and `use: { storageState: ... }`. Needs the
    app at a known URL before the tests start.
  - **Worker fixture** (this repo, `auth.ts`): one login per worker,
    file named by `parallelIndex`. Fits here because each worker starts its
    own site on its own port.
- The file is a **credential**: keep it out of git (`test-results/` is
  ignored here; the docs use `playwright/.auth/` plus a `.gitignore` line).

## The calls

| Call | Notes |
|---|---|
| `await context.storageState()` | `{ cookies, origins }` |
| `await context.storageState({ path })` | also writes the file |
| `browser.newContext({ storageState: pathOrObject })` | a context that starts with it |
| `test.use({ storageState: 'file.json' })` | for every test in a file / describe; the file must exist before the test starts |
| fixture override `storageState: async ({ ... }, use) => use(file)` | computed per worker, as in `auth.ts` |
| `workerInfo.project.outputDir`, `workerInfo.parallelIndex` | where the file goes, and a name unique per running worker |
| `test.use({ storageState: { cookies: [], origins: [] } })` | logged out again, inside a logged-in file |

## In Robot Framework

SeleniumLibrary has no storage state: the usual way is to log in once in
`Suite Setup` and keep the browser open for the suite, which also shares
everything else between tests. The cookie route is `Get Cookies` after
login and `Add Cookie` in a new browser. Browser library (the Playwright-
based one) has the real thing: `Save Storage State` and `New Context
storageState=...`.

## Interview question

**"How do you avoid logging in in every test?"** - Log in once, save the
storage state, start each test's context from it. Each test still has an
isolated context; only the starting cookies and localStorage are shared.

**"What can go wrong?"** - The session can expire mid-run, or a test can end
it on the server (logout, password change) for everyone sharing it; the
saved file is a credential and must not be committed; localStorage is per
origin, so a state saved on one host or port does not carry it to another.

**"Setup project or fixture?"** - A setup project when the app is at one
known URL for the whole run; a worker fixture when each worker has its own
environment or its own account.
