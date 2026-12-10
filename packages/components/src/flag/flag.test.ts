import { afterEach, describe, expect, it } from 'vitest';
import type { LmFlag } from './flag.js';
import './flag.js';

function createFlag(options: Partial<LmFlag> = {}): LmFlag {
  const flag = document.createElement('lm-flag') as LmFlag;
  Object.assign(flag, options);
  document.body.append(flag);
  return flag;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-flag', () => {
  it('renders a known country with a case-insensitive code', async () => {
    const flag = createFlag({ country: 'ES' });
    await flag.updateComplete;

    expect(flag.countryCode).toBe('es');
    expect(flag.shadowRoot?.querySelector('[part~="flag"]')?.getAttribute('src')).toContain(
      'flags/es.svg',
    );
    expect(flag.shadowRoot?.querySelector('[part~="fallback"]')).toBeNull();
  });

  it('is decorative by default', async () => {
    const flag = createFlag({ country: 'es' });
    await flag.updateComplete;

    const base = flag.shadowRoot?.querySelector('[part~="base"]');
    expect(base?.getAttribute('aria-hidden')).toBe('true');
    expect(base?.hasAttribute('role')).toBe(false);
  });

  it('exposes an accessible name when label is set', async () => {
    const flag = createFlag({ country: 'es', label: 'Spain' });
    await flag.updateComplete;

    const base = flag.shadowRoot?.querySelector('[part~="base"]');
    expect(base?.getAttribute('role')).toBe('img');
    expect(base?.getAttribute('aria-label')).toBe('Spain');
    expect(base?.hasAttribute('aria-hidden')).toBe(false);
  });

  it('reflects the size and shape', async () => {
    const flag = createFlag({ country: 'es', size: 'lg', shape: 'circle' });
    await flag.updateComplete;

    expect(flag.getAttribute('size')).toBe('lg');
    expect(flag.getAttribute('shape')).toBe('circle');
  });

  it('renders a placeholder for unknown or missing countries', async () => {
    const unknown = createFlag({ country: 'zz' });
    await unknown.updateComplete;
    expect(unknown.shadowRoot?.querySelector('[part~="flag"]')).toBeNull();
    expect(unknown.shadowRoot?.querySelector('[part~="fallback"]')?.textContent).toBe('zz');

    const empty = createFlag({ country: 'not-a-code' });
    await empty.updateComplete;
    expect(empty.shadowRoot?.querySelector('[part~="fallback"]')?.textContent).toBe('?');
  });

  it('falls back when the image cannot be loaded and recovers on a new country', async () => {
    const flag = createFlag({ country: 'es' });
    await flag.updateComplete;

    flag.shadowRoot?.querySelector('[part~="flag"]')?.dispatchEvent(new Event('error'));
    await flag.updateComplete;

    expect(flag.shadowRoot?.querySelector('[part~="flag"]')).toBeNull();
    expect(flag.shadowRoot?.querySelector('[part~="fallback"]')?.textContent).toBe('es');

    flag.country = 'us';
    await flag.updateComplete;

    expect(flag.shadowRoot?.querySelector('[part~="flag"]')).not.toBeNull();
    expect(flag.shadowRoot?.querySelector('[part~="fallback"]')).toBeNull();
  });
});
