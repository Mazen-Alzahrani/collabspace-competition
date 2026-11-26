import { expect } from 'vitest';
import { axe } from 'vitest-axe';

/** Fails with the full list of axe violations (rule id, impacted nodes) when there are any. */
export async function expectNoA11yViolations(container: Element): Promise<void> {
  const results = await axe(container);
  expect(results.violations).toEqual([]);
}
