// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { configureLumbreLocalization, getLocale } from './i18n.js';

describe('localization on the server', () => {
  it('resolves the locale without touching the browser runtime', async () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');

    await expect(configureLumbreLocalization({ locale: 'es' })).resolves.toBe('en');
    expect(getLocale()).toBe('en');
  });
});
