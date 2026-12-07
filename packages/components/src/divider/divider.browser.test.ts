import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './divider.js';
import type { LmDivider } from './divider.js';

function createDivider(): LmDivider {
  const divider = document.createElement('lm-divider') as LmDivider;
  document.body.append(divider);
  return divider;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-divider in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const divider = createDivider();
    await divider.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await divider.updateComplete;
      await expectAxeClean();
    }
  });

  it('draws the line in the matching orientation', async () => {
    const divider = createDivider();
    await divider.updateComplete;

    let base = divider.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    expect(base && getComputedStyle(base).borderBlockStartWidth).toBe('1px');

    divider.vertical = true;
    await divider.updateComplete;
    base = divider.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    expect(base && getComputedStyle(base).borderInlineStartWidth).toBe('1px');
    expect(base && getComputedStyle(base).borderBlockStartWidth).toBe('0px');
  });
});
