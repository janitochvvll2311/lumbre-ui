import axe from 'axe-core';
import { expect } from 'vitest';

/**
 * Runs axe against a container and asserts zero violations, printing the
 * violations with context when the assertion fails.
 */
export async function expectAxeClean(container: Element | Document = document.body): Promise<void> {
  const results = await axe.run(container);
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}
