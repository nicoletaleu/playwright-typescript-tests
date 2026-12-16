/**
 * Lesson 20 - accessibility: automated checks with axe-core.
 *
 * @axe-core/playwright injects axe into the page and returns the rules that
 * failed, each with the elements that broke it. Run it on a page, assert the
 * list of violations is empty, and a missing alt text or a low-contrast
 * label fails the build like any other bug.
 *
 * Be honest about the limit: axe finds roughly a third of the accessibility
 * problems, the ones a machine can decide (no alt attribute, bad contrast, a
 * form field without a label). It cannot tell if an alt text is a *good*
 * description, or if the tab order makes sense. A green axe run means "no
 * known automatic failures", not "accessible".
 *
 * Pages: /a11y-bad (four faults on purpose), /a11y-good, /login.
 * Run only this lesson:  npx playwright test tests/20-accessibility
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '../../fixtures/site';

test.describe('scanning a page', () => {
  test('the fixed page has no violations', async ({ page }) => {
    await page.goto('/a11y-good');
    const results = await new AxeBuilder({ page }).analyze();
    // When this fails, the message is the whole results object. Read
    // results.violations[i].id and .nodes[j].target to see what and where.
    expect(results.violations).toEqual([]);
  });

  test('the broken page is caught - the rule ids are the contract', async ({ page }) => {
    await page.goto('/a11y-bad');
    const results = await new AxeBuilder({ page }).analyze();
    const ids = results.violations.map((v) => v.id).sort();
    // image-alt: <img> without alt.   label: input without a label.
    // button-name: empty button.      color-contrast: grey text on white.
    expect(ids).toEqual(['button-name', 'color-contrast', 'image-alt', 'label']);
  });

  test('a violation names the element that broke it', async ({ page }) => {
    await page.goto('/a11y-bad');
    const results = await new AxeBuilder({ page }).analyze();
    const label = results.violations.find((v) => v.id === 'label');
    // target is a CSS selector path - paste it into the browser to find the node.
    expect(label?.nodes[0].target).toEqual(['#email']);
    expect(label?.impact).toBe('critical');
  });
});

test.describe('narrowing the scan', () => {
  test('withTags runs only one family of rules', async ({ page }) => {
    await page.goto('/a11y-bad');
    // wcag2a is the basic WCAG 2.0 level A set. color-contrast is level AA,
    // so it is not in the run and does not show up.
    const results = await new AxeBuilder({ page }).withTags(['wcag2a']).analyze();
    const ids = results.violations.map((v) => v.id);
    expect(ids).not.toContain('color-contrast');
    expect(ids).toContain('image-alt');
  });

  test('disableRules switches one rule off - and a comment should say why', async ({ page }) => {
    await page.goto('/a11y-bad');
    const results = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze();
    expect(results.violations.map((v) => v.id)).not.toContain('color-contrast');
  });

  test('include limits the scan to one part of the page', async ({ page }) => {
    await page.goto('/a11y-bad');
    // Only the form: the image fault is outside it and is not reported.
    const results = await new AxeBuilder({ page }).include('form').analyze();
    const ids = results.violations.map((v) => v.id).sort();
    expect(ids).toEqual(['button-name', 'label']);
  });
});

test.describe('the other half: what axe cannot see', () => {
  test('keyboard: Tab reaches the field and the button, in order', async ({ page }) => {
    await page.goto('/a11y-good');
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Your email')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Subscribe' })).toBeFocused();
  });

  test('the label is wired to the field, not just placed next to it', async ({ page }) => {
    await page.goto('/a11y-good');
    // getByLabel only finds the field if <label for> points at its id. A
    // sighted user sees the text either way; a screen reader needs the link.
    await page.getByLabel('Your email').fill('nicoleta@example.com');
    await expect(page.locator('#email')).toHaveValue('nicoleta@example.com');
  });
});

test.describe('the existing site', () => {
  test('the login page: a baseline of what it fails today', async ({ page }) => {
    await page.goto('/login');
    const results = await new AxeBuilder({ page }).analyze();
    // Not asserted to be empty on purpose: a real, older page rarely is. The
    // useful move is to record the known list, so a NEW violation fails the
    // test while the old ones are a visible to-do. See NOTES.md.
    const ids = results.violations.map((v) => v.id);
    // Today: no <main> landmark, no <h1>, content outside any landmark. A new
    // fault adds an id and fails here; fixing one fails too, until this list
    // is shortened - that is the baseline doing its job.
    expect(ids.sort()).toEqual(['landmark-one-main', 'page-has-heading-one', 'region']);
  });
});
