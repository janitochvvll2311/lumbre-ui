let scrollLocks = 0;
let previousBodyOverflow = '';

/**
 * Locks body scroll and returns an idempotent release function.
 *
 * Reference-counted so nested overlays keep the lock until the last one
 * releases it.
 */
export function lockBodyScroll(): () => void {
  if (typeof document === 'undefined' || !document.body) return () => {};

  if (scrollLocks === 0) {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  scrollLocks += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLocks = Math.max(0, scrollLocks - 1);
    if (scrollLocks === 0) document.body.style.overflow = previousBodyOverflow;
  };
}
