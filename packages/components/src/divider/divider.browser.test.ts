import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './divider.js';
import { dividerStyles } from './divider.styles.js';
import type { LmDivider } from './divider.js';

function createDivider(): LmDivider {
  const divider = document.createElement('lm-divider') as LmDivider;
  document.body.append(divider);
  return divider;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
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

  it('supports decorative mode, RTL and forced-colors', async () => {
    const divider = createDivider();
    divider.decorative = true;
    divider.vertical = true;
    await divider.updateComplete;
    expect(divider.getAttribute('role')).toBe('presentation');
    expect(divider.hasAttribute('aria-orientation')).toBe(false);

    divider.decorative = false;
    document.documentElement.dir = 'rtl';
    await divider.updateComplete;
    expect(divider.getAttribute('aria-orientation')).toBe('vertical');
    const base = divider.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    expect(getComputedStyle(base as HTMLElement).borderInlineStartWidth).toBe('1px');

    const styles = dividerStyles.cssText;
    expect(styles).toContain('forced-colors: active');
    expect(styles).not.toContain('animation');
    expect(styles).not.toContain('transition');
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
