export type TestViewport = 'desktop' | 'tablet' | 'mobile';

/** Viewport modes used by the browser matrix. */
export const VIEWPORTS: readonly TestViewport[] = ['desktop', 'tablet', 'mobile'];

/**
 * Forces the effective viewport mode through the documented `data-viewport`
 * contract. Pass `null` to clear both `data-viewport` and `data-viewport-mode`.
 */
export function setViewport(mode: TestViewport | null): void {
  if (mode) document.documentElement.dataset.viewport = mode;
  else resetViewport();
}

/**
 * Clears the forced viewport mode and the effective `data-viewport`, so a test
 * cannot inherit either half of the documented contract.
 */
export function resetViewport(): void {
  delete document.documentElement.dataset.viewport;
  delete document.documentElement.dataset.viewportMode;
}
