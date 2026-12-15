import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './color-swatch.js';
import type { LmColorSwatch } from './color-swatch.js';
import { colorSwatchStyles } from './color-swatch.styles.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-color-swatch in the browser', () => {
  it('has no axe violations in light, dark and selected states', async () => {
    const swatch = document.createElement('lm-color-swatch') as LmColorSwatch;
    swatch.color = '#4666e0';
    swatch.label = 'Brand blue';
    const main = document.createElement('main');
    main.append(swatch);
    document.body.append(main);
    await swatch.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await swatch.updateComplete;
      await expectAxeClean();
    }

    swatch.selected = true;
    await swatch.updateComplete;
    await expectAxeClean();
  });

  it('renders a visible chip with checkerboard contrast for transparency', async () => {
    const swatch = document.createElement('lm-color-swatch') as LmColorSwatch;
    swatch.color = '#4666e080';
    swatch.label = 'Overlay';
    const main = document.createElement('main');
    main.append(swatch);
    document.body.append(main);
    await swatch.updateComplete;

    const chip = swatch.shadowRoot?.querySelector<HTMLElement>('[part="swatch"]');
    expect(chip?.getBoundingClientRect().width).toBeGreaterThan(8);
    expect(chip?.getAttribute('role')).toBe('img');
    expect(chip?.getAttribute('aria-label')).toBe('Overlay');
  });

  it('supports RTL, mobile widths, selected/disabled states and forced colors without motion', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const swatch = document.createElement('lm-color-swatch') as LmColorSwatch;
    swatch.color = '#4666e080';
    swatch.label = 'Overlay';
    swatch.selected = true;
    swatch.disabled = true;
    swatch.size = 'lg';
    const main = document.createElement('main');
    main.append(swatch);
    document.body.append(main);
    await swatch.updateComplete;

    expect(swatch.matches(':dir(rtl)')).toBe(true);
    expect(swatch.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    expect(swatch.shadowRoot?.querySelector('.check')?.getAttribute('aria-hidden')).toBe('true');
    expect(
      swatch.shadowRoot?.querySelector('[part="swatch"]')?.getBoundingClientRect().width,
    ).toBeGreaterThan(32);
    expect(Number.parseFloat(getComputedStyle(swatch).opacity)).toBeLessThan(1);
    expect(swatch.shadowRoot?.querySelector('[part="swatch"]')?.getAttribute('aria-disabled')).toBe(
      'true',
    );

    const styles = colorSwatchStyles.cssText;
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
  });
});
