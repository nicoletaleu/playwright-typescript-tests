# 07 - Frames, tabs, popups, contexts

## The idea

Each of these is a boundary a plain locator does not cross.

- **An `<iframe>`** is another document. `page.frameLocator('iframe[title="Payment"]')`
  steps inside; nested frames chain: `.frameLocator(...)` again. From a
  locator you already have, `locator.contentFrame()` does the same.
- **A new tab** (`target="_blank"`) is a new `Page` in the same context.
  Start `context.waitForEvent('page')` **before** the click, await it after.
- **A popup** (`window.open`) is the same, announced on the opener:
  `page.waitForEvent('popup')`.
- **A browser context** is a clean profile: its own cookies and storage.
  `browser.newContext()` twice is two users at once in one test.

## The calls

| Call | Notes |
|---|---|
| `page.frameLocator(selector)` | then any locator, inside the frame; waits like a locator |
| `frameLocator(...).frameLocator(...)` | a frame inside a frame |
| `page.getByTitle('Payment').contentFrame()` | from a locator to its frame |
| `page.frame({ name })` / `page.frames()` | the `Frame` object (URL, name); no waiting |
| `const p = context.waitForEvent('page'); await click; await p` | new tab: wait first |
| `page.waitForEvent('popup')` | a window opened by this page |
| `popup.waitForEvent('close')` / `isClosed()` | a popup that closes itself |
| `context.pages()` | every open page in the context |
| `browser.newContext({ baseURL })` | another user; close it yourself in `finally` |
| `context.cookies()` | what that user's browser holds |

## In Robot Framework

Browser library has no frame keyword: a selector crosses into a frame with
`>>>`, as in `iframe[title="Payment"] >>> #holder`. Tabs and popups:
`Wait For New Page`, then `Switch Page` to move between them - one active
page at a time, where Playwright keeps a variable per page. Contexts:
`New Context` + `New Page`, `Switch Context` to go back.

## Interview question

**"How do you work with an iframe in Playwright?"** - `frameLocator` on the
iframe element, then ordinary locators inside it; chain it for a nested
frame. No switching back as in Selenium (`switchTo().frame` /
`defaultContent`): the page locator still works on the page.

**"How do you handle a new tab?"** - Start waiting for the `page` event
before the click, await it after; the result is a `Page` to use like any
other. Waiting after the click races the event and can miss it.

**"How do you test two users at once?"** - Two browser contexts in one test:
separate cookies and storage, one browser process.
