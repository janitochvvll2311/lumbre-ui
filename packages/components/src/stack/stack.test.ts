import { afterEach, describe, expect, it } from 'vitest';
import './stack.js';
import type { LmStack } from './stack.js';

function createStack(): LmStack {
  const stack = document.createElement('lm-stack') as LmStack;
  document.body.append(stack);
  return stack;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-stack', () => {
  it('exposes defaults and renders a slot', async () => {
    const stack = createStack();
    await stack.updateComplete;

    expect(stack.gap).toBe('md');
    expect(stack.align).toBe('stretch');
    expect(stack.justify).toBe('start');
    expect(stack.container).toBe('inline-size');
    expect(stack.shadowRoot?.querySelector('slot')).not.toBeNull();
  });

  it('reflects spacing and alignment attributes', async () => {
    const stack = createStack();
    stack.gap = 'xl';
    stack.align = 'center';
    stack.justify = 'between';
    await stack.updateComplete;

    expect(stack.getAttribute('gap')).toBe('xl');
    expect(stack.getAttribute('align')).toBe('center');
    expect(stack.getAttribute('justify')).toBe('between');
  });
});
