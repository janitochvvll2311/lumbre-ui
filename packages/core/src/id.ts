let counter = 0;

/** Generates a unique, human-readable id for ARIA relationships. */
export function createId(prefix = 'lm'): string {
  counter += 1;
  return `${prefix}-${counter}`;
}

/**
 * Resets the id sequence.
 *
 * Call it before a server render and before hydration on the client so both
 * sides generate the same ids in the same order.
 */
export function resetIdCounter(value = 0): void {
  counter = Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;
}
