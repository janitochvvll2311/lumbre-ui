function matches(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia(query).matches;
}

/** True when the user asked for reduced motion. */
export function prefersReducedMotion(): boolean {
  return matches('(prefers-reduced-motion: reduce)');
}

/** True when the user asked for more contrast. */
export function prefersContrast(): boolean {
  return matches('(prefers-contrast: more)');
}
