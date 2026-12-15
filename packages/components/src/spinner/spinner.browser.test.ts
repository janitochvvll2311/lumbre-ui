import { afterEach, describe, expect, it } from 'vitest';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './spinner.js';
import { spinnerStyles } from './spinner.styles.js';
import type { LmSpinner } from './spinner.js';

function createSpinner(): LmSpinner {
  const spinner = document.createElement('lm-spinner') as LmSpinner;
  document.body.append(spinner);
  return spinner;
}

function ariaLabel(spinner: LmSpinner): string | null | undefined {
  return spinner.shadowRoot?.querySelector('.base')?.getAttribute('aria-label');
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  resetViewport();
});

describe('lm-spinner localization', () => {
  it('re-renders the default label when the locale changes', async () => {
    const spinner = createSpinner();
    await spinner.updateComplete;
    expect(ariaLabel(spinner)).toBe('Loading');

    await configureLumbreLocalization({ locale: 'es' });
    await spinner.updateComplete;
    expect(ariaLabel(spinner)).toBe('Cargando');

    await configureLumbreLocalization({ locale: 'en' });
    await spinner.updateComplete;
    expect(ariaLabel(spinner)).toBe('Loading');
  });

  it('scales sizes and honors reduced motion and forced colors', async () => {
    const spinner = createSpinner();
    await spinner.updateComplete;
    for (const [size, expected] of [
      ['sm', 16],
      ['md', 24],
      ['lg', 32],
    ] as const) {
      spinner.size = size;
      await spinner.updateComplete;
      expect(getComputedStyle(spinner).inlineSize).toBe(`${expected}px`);
      expect(getComputedStyle(spinner).blockSize).toBe(`${expected}px`);
    }
    const styles = spinnerStyles.cssText;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
  });

  it('keeps an explicit label over the translated default', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    const spinner = createSpinner();
    spinner.label = 'Guardando';
    await spinner.updateComplete;

    expect(ariaLabel(spinner)).toBe('Guardando');
    await configureLumbreLocalization({ locale: 'en' });
  });
});

describe('lm-spinner axe coverage', () => {
  it('has no axe violations in both themes and sizes', async () => {
    const spinner = createSpinner();
    spinner.label = 'Loading accounts';
    await spinner.updateComplete;
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      for (const size of ['sm', 'md', 'lg'] as const) {
        spinner.size = size;
        await spinner.updateComplete;
        await expectAxeClean();
      }
    }
    document.documentElement.removeAttribute('data-lm-theme');
  });
});
