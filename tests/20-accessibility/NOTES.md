# 20 - Accessibility: automated checks with axe-core

## The idea

- **axe-core** is a rules engine for accessibility. `@axe-core/playwright`
  injects it into the page and `new AxeBuilder({ page }).analyze()` returns
  `results.violations`: each failed rule with an `id` (`image-alt`,
  `label`, `button-name`, `color-contrast`), an `impact`
  (`minor` to `critical`), a `helpUrl` and the `nodes` that broke it, each
  with a CSS `target`.
- The test is one line: `expect(results.violations).toEqual([])`. An empty
  list is the pass condition; a failure prints what broke and where.
- **Axe cannot judge everything.** It decides what a machine can: an
  attribute is missing, a ratio is below 4.5:1. It cannot tell if an alt text
  describes the picture, if the focus order makes sense or if a screen
  reader announces a dialog. Automated checks find a minority of the
  problems; keyboard and screen-reader checks by a person find the rest. A
  green run means "no known automatic failures".
- **Scope the scan** instead of switching it off: `.withTags(['wcag2a',
  'wcag2aa'])` picks a standard, `.include('form')` / `.exclude('#ad')` pick
  a region, `.disableRules(['color-contrast'])` drops one rule. Every
  disabled rule needs a comment saying why and a ticket to remove it.
- **An old page is not clean.** Do not assert nothing about it. Record the
  current ids as the baseline and assert the scan equals it: a *new*
  violation fails the test, and the known ones stay a visible to-do. The
  cost: when someone fixes one, the test fails until the baseline is
  updated - which is a good moment to notice.
- **Do the keyboard half in the test too.** `page.keyboard.press('Tab')` and
  `toBeFocused()` check the order; `getByLabel` and `getByRole` only find an
  element when its label and role are right, so a locator that works is
  already a small accessibility check.

## Running it

| Command | What it does |
|---|---|
| `npx playwright test tests/20-accessibility` | this lesson |
| `npx playwright test tests/20-accessibility -g "broken page"` | one test |

## The pages

`site/pages/a11y-bad.html` has four faults on purpose (no alt, no label, an
empty button, grey text at about 2.3:1); `a11y-good.html` is the same page
with each fixed. Fix, scan, compare: it is the fastest way to learn what each
rule id means.
