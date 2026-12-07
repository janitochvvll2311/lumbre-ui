import { afterEach, describe, expect, it } from 'vitest';
import { lockBodyScroll } from './scroll-lock.js';

const originalInnerWidth = Object.getOwnPropertyDescriptor(window, 'innerWidth');
const originalClientWidth = Object.getOwnPropertyDescriptor(
  document.documentElement,
  'clientWidth',
);

function mockViewport(innerWidth: number, clientWidth: number): void {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: innerWidth });
  Object.defineProperty(document.documentElement, 'clientWidth', {
    configurable: true,
    value: clientWidth,
  });
}

afterEach(() => {
  document.body.style.overflow = '';
  document.body.style.paddingInlineEnd = '';
  if (originalInnerWidth) Object.defineProperty(window, 'innerWidth', originalInnerWidth);
  else delete (window as unknown as { innerWidth?: number }).innerWidth;
  if (originalClientWidth) {
    Object.defineProperty(document.documentElement, 'clientWidth', originalClientWidth);
  } else {
    delete (document.documentElement as unknown as { clientWidth?: number }).clientWidth;
  }
});

describe('lockBodyScroll', () => {
  it('compensates the classic scrollbar and restores the body', () => {
    document.body.style.paddingInlineEnd = '4px';
    mockViewport(1000, 985);

    const release = lockBodyScroll();

    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingInlineEnd).toBe('calc(4px + 15px)');

    release();
    expect(document.body.style.overflow).toBe('');
    expect(document.body.style.paddingInlineEnd).toBe('4px');
  });

  it('is reference counted across nested locks', () => {
    mockViewport(1000, 985);

    const first = lockBodyScroll();
    const second = lockBodyScroll();
    expect(document.body.style.overflow).toBe('hidden');

    first();
    expect(document.body.style.overflow).toBe('hidden');

    second();
    expect(document.body.style.overflow).toBe('');
    expect(document.body.style.paddingInlineEnd).toBe('');
  });

  it('does not add padding with overlay scrollbars', () => {
    document.body.style.paddingInlineEnd = '8px';
    mockViewport(1000, 1000);

    const release = lockBodyScroll();

    expect(document.body.style.paddingInlineEnd).toBe('8px');
    release();
    expect(document.body.style.paddingInlineEnd).toBe('8px');
  });
});
