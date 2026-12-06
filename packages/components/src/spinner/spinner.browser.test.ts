import { afterEach, describe, expect, it } from 'vitest';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import './spinner.js';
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

  it('keeps an explicit label over the translated default', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    const spinner = createSpinner();
    spinner.label = 'Guardando';
    await spinner.updateComplete;

    expect(ariaLabel(spinner)).toBe('Guardando');
    await configureLumbreLocalization({ locale: 'en' });
  });
});
