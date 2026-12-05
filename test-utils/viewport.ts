export type TestViewport = 'desktop' | 'tablet' | 'mobile';

/**
 * Forces the viewport mode through the documented `data-viewport` contract.
 * Pass `null` to return to the automatic resolution.
 */
export function setViewport(mode: TestViewport | null): void {
  if (mode) document.documentElement.dataset.viewport = mode;
  else delete document.documentElement.dataset.viewport;
}

/**
 * Clears the forced viewport mode and the effective `data-viewport`, so a test
 * cannot inherit either half of the documented contract.
 */
export function resetViewport(): void {
  delete document.documentElement.dataset.viewport;
  delete document.documentElement.dataset.viewportMode;
}
