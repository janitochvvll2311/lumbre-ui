import { afterEach, describe, expect, it } from 'vitest';
import './divider.js';
import type { LmDivider } from './divider.js';

function createDivider(): LmDivider {
  const divider = document.createElement('lm-divider') as LmDivider;
  document.body.append(divider);
  return divider;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-divider', () => {
  it('is a horizontal separator by default', async () => {
    const divider = createDivider();
    await divider.updateComplete;

    expect(divider.getAttribute('role')).toBe('separator');
    expect(divider.getAttribute('aria-orientation')).toBe('horizontal');
    expect(divider.shadowRoot?.querySelector('[part="base"]')).not.toBeNull();
  });

  it('becomes a vertical separator', async () => {
    const divider = createDivider();
    divider.vertical = true;
    await divider.updateComplete;

    expect(divider.hasAttribute('vertical')).toBe(true);
    expect(divider.getAttribute('aria-orientation')).toBe('vertical');
  });

  it('can be hidden from assistive technology', async () => {
    const divider = createDivider();
    divider.decorative = true;
    await divider.updateComplete;

    expect(divider.getAttribute('role')).toBe('presentation');
    expect(divider.hasAttribute('aria-orientation')).toBe(false);
  });
});
