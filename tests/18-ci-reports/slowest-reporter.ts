/**
 * Lesson 18 - a custom reporter: a class with methods Playwright calls as the
 * run goes. This one adds a short summary at the end - totals by status and
 * the slowest tests - to whatever other reporter is printing the run.
 *
 * It is not in playwright.config.ts, so the normal output does not change.
 * Try it:
 *   npx playwright test tests/18-ci-reports --reporter=list,./tests/18-ci-reports/slowest-reporter.ts
 * Or give it options, which arrive in the constructor:
 *   reporter: [['list'], ['./tests/18-ci-reports/slowest-reporter.ts', { top: 3 }]]
 */
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';

interface Options {
  /** How many of the slowest tests to list. */
  top?: number;
}

export default class SlowestReporter implements Reporter {
  private readonly top: number;
  private readonly durations: { title: string; ms: number }[] = [];
  private readonly byStatus = new Map<string, number>();

  constructor(options: Options = {}) {
    this.top = options.top ?? 5;
  }

  // false: this reporter adds lines to the output, it does not replace the
  // reporter that prints the progress. (A reporter that prints each test
  // itself returns true, and Playwright then adds no default one.)
  printsToStdio(): boolean {
    return false;
  }

  // Called after every attempt of every test - a retried test reports twice.
  onTestEnd(test: TestCase, result: TestResult): void {
    // titlePath() is ['', project, file, ...describes, title]; the first two
    // are the empty root and the project name.
    this.durations.push({ title: test.titlePath().slice(2).join(' > '), ms: result.duration });
    this.byStatus.set(result.status, (this.byStatus.get(result.status) ?? 0) + 1);
  }

  onEnd(result: FullResult): void {
    const slowest = [...this.durations].sort((a, b) => b.ms - a.ms).slice(0, this.top);
    const totals = [...this.byStatus].map(([status, n]) => `${n} ${status}`).join(', ');
    const lines = slowest.map(({ title, ms }) => `  ${String(ms).padStart(6)} ms  ${title}`);
    // stdout would be mixed into another reporter's lines; stderr is not.
    console.error(`\nslowest-reporter: run ${result.status} - ${totals}\n${lines.join('\n')}`);
  }
}
