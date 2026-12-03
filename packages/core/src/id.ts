let counter = 0;

/** Generates a unique, human-readable id for ARIA relationships. */
export function createId(prefix = 'lm'): string {
  counter += 1;
  return `${prefix}-${counter}`;
}
