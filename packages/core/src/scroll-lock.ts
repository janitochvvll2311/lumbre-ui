let scrollLocks = 0;
let previousBodyOverflow = '';
let previousBodyPaddingInlineEnd = '';

function scrollbarWidth(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
  const root = document.documentElement;
  if (!root.clientWidth) return 0;
  return Math.max(0, window.innerWidth - root.clientWidth);
}

/**
 * Locks body scroll and returns an idempotent release function.
 *
 * Reference-counted so nested overlays keep the lock until the last one
 * releases it. When a classic scrollbar disappears, the body gets matching
 * inline-end padding so the layout does not shift.
 */
export function lockBodyScroll(): () => void {
  if (typeof document === 'undefined' || !document.body) return () => {};

  if (scrollLocks === 0) {
    previousBodyOverflow = document.body.style.overflow;
    previousBodyPaddingInlineEnd = document.body.style.paddingInlineEnd;

    const width = scrollbarWidth();
    if (width > 0) {
      const current = getComputedStyle(document.body).paddingInlineEnd || '0px';
      document.body.style.paddingInlineEnd = `calc(${current} + ${width}px)`;
    }
    document.body.style.overflow = 'hidden';
  }
  scrollLocks += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLocks = Math.max(0, scrollLocks - 1);
    if (scrollLocks === 0) {
      document.body.style.overflow = previousBodyOverflow;
      document.body.style.paddingInlineEnd = previousBodyPaddingInlineEnd;
    }
  };
}
