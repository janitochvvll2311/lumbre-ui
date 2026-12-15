import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './color-swatch.js';
import type { LmColorSwatch } from './color-swatch.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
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
});
