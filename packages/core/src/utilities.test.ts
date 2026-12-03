import { afterEach, describe, expect, it, vi } from 'vitest';
import { createId } from './id.js';
import { prefersContrast, prefersReducedMotion } from './media.js';
import { visuallyHiddenStyles } from './styles.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createId', () => {
  it('generates unique ids with a prefix', () => {
    const first = createId('field');
    const second = createId('field');

    expect(first).toMatch(/^field-\d+$/);
    expect(second).not.toBe(first);
  });
});

describe('media queries', () => {
  it('returns false when matchMedia is unavailable', () => {
    const original = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: undefined });

    expect(prefersReducedMotion()).toBe(false);
    expect(prefersContrast()).toBe(false);

    Object.defineProperty(window, 'matchMedia', { configurable: true, value: original });
  });

  it('reads the media query result', () => {
    const matchMedia = vi.fn((query: string) => ({
      matches: query.includes('reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: matchMedia });

    expect(prefersReducedMotion()).toBe(true);
    expect(prefersContrast()).toBe(false);
  });
});

describe('visuallyHiddenStyles', () => {
  it('includes the expected rules', () => {
    expect(visuallyHiddenStyles.cssText).toContain('position: absolute');
    expect(visuallyHiddenStyles.cssText).toContain('clip: rect(0, 0, 0, 0)');
  });
});
