/**
 * Lesson 23 - custom matchers, added with expect.extend.
 * Import `expect` from here instead of from './site' to get them.
 */
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect as base } from './site';

export const expect = base.extend({
  /** Passes when axe reports nothing; the failure names rule and element. */
  async toHaveNoViolations(page: Page) {
    const { violations } = await new AxeBuilder({ page }).analyze();
    const pass = violations.length === 0;
    const found = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
    return {
      pass,
      name: 'toHaveNoViolations',
      message: () =>
        pass ? 'expected accessibility violations, found none' : `accessibility violations:\n${found.join('\n')}`,
    };
  },

  /** A pure value matcher: no page, no waiting. */
  toBeSorted(received: string[]) {
    const sorted = [...received].sort((a, b) => a.localeCompare(b));
    const pass = received.every((value, i) => value === sorted[i]);
    return {
      pass,
      name: 'toBeSorted',
      message: () => `expected ${this.isNot ? 'an unsorted' : 'a sorted'} list, got: ${received.join(', ')}`,
    };
  },
});
