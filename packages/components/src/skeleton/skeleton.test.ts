import { afterEach, describe, expect, it } from 'vitest';
import './skeleton.js';
import type { LmSkeleton } from './skeleton.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-skeleton', () => {
  it('renders the requested number of text lines', async () => {
    const element = document.createElement('lm-skeleton') as LmSkeleton;
    element.lines = 3;
    document.body.append(element);
    await element.updateComplete;

    expect(element.shadowRoot?.querySelectorAll('.skeleton')).toHaveLength(3);
    expect(element.shadowRoot?.querySelector('.lines')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders a single shape for rect and circle variants', async () => {
    const element = document.createElement('lm-skeleton') as LmSkeleton;
    element.variant = 'circle';
    element.lines = 5;
    element.width = '3rem';
    document.body.append(element);
    await element.updateComplete;

    expect(element.shadowRoot?.querySelectorAll('.skeleton')).toHaveLength(1);
    expect(
      element.shadowRoot?.querySelector<HTMLElement>('.lines')?.getAttribute('style'),
    ).toContain('--lm-skeleton-width:3rem');
  });
});
