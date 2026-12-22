# 23 - Custom matchers and ARIA snapshots

## The idea

- `expect.extend({ name(received, ...args) { return { pass, message, name } } })`
  adds a matcher. `message` is a function, and it is the point: say what was
  found, not only that it failed. `this.isNot` tells you about `.not`.
- A matcher that reads once does not retry. For something that changes,
  use a built-in web-first assertion inside it, or `expect.poll`.
- `toMatchAriaSnapshot` compares roles and accessible names. It survives CSS
  and markup refactors, and fails when a label or a heading level changes.
- Keep snapshots small and partial (one region). A whole-page snapshot fails
  on every copy change, and people start updating it without reading.

## Running it

| Command | What it does |
|---|---|
| `npx playwright test tests/23-matchers-aria` | this lesson |
