// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from 'vitest';
import { configureLumbreLocalization, getLocale, msg, resolveLocale } from './i18n.js';

afterEach(() => {
  document.documentElement.lang = '';
});

describe('localization', () => {
  it('resolves the locale from the closest lang attribute', () => {
    const container = document.createElement('div');
    container.lang = 'es';
    const child = document.createElement('span');
    container.append(child);

    expect(resolveLocale(child)).toBe('es');
  });

  it('falls back to en', () => {
    expect(resolveLocale()).toBe('en');
  });

  it('activates the Spanish catalog and translates messages', async () => {
    await configureLumbreLocalization({ locale: 'es' });

    expect(getLocale()).toBe('es');
    expect(msg('Loading', { id: 'spinner.loading' })).toBe('Cargando');
    expect(msg('Please select an option.', { id: 'select.valueMissing' })).toBe(
      'Selecciona una opción.',
    );
  });

  it('returns to the source locale', async () => {
    await configureLumbreLocalization({ locale: 'en' });

    expect(getLocale()).toBe('en');
    expect(msg('Loading', { id: 'spinner.loading' })).toBe('Loading');
  });
});
