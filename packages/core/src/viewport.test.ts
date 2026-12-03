import { describe, expect, it } from 'vitest';
import { DESKTOP_MIN, TABLET_MIN, resolveViewport } from './viewport.js';

describe('resolveViewport', () => {
  it('follows the width in auto mode', () => {
    expect(resolveViewport('auto', TABLET_MIN - 1)).toBe('mobile');
    expect(resolveViewport('auto', TABLET_MIN)).toBe('tablet');
    expect(resolveViewport('auto', DESKTOP_MIN - 1)).toBe('tablet');
    expect(resolveViewport('auto', DESKTOP_MIN)).toBe('desktop');
  });

  it('honours a pinned mode regardless of width', () => {
    expect(resolveViewport('mobile', 1600)).toBe('mobile');
    expect(resolveViewport('desktop', 320)).toBe('desktop');
    expect(resolveViewport('tablet', 320)).toBe('tablet');
  });

  it('accepts custom breakpoints', () => {
    expect(resolveViewport('auto', 500, { tabletMin: 400, desktopMin: 900 })).toBe('tablet');
    expect(resolveViewport('auto', 950, { tabletMin: 400, desktopMin: 900 })).toBe('desktop');
  });
});
