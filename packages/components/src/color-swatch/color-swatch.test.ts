import { afterEach, describe, expect, it } from 'vitest';
import './color-swatch.js';
import type { LmColorSwatch } from './color-swatch.js';

function createSwatch(overrides: Partial<LmColorSwatch> = {}): LmColorSwatch {
  const swatch = document.createElement('lm-color-swatch') as LmColorSwatch;
  Object.assign(swatch, overrides);
  document.body.append(swatch);
  return swatch;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-color-swatch', () => {
  it('renders a normalized color chip', async () => {
    const swatch = createSwatch({ color: '#ABC' });
    await swatch.updateComplete;

    const chip = swatch.shadowRoot?.querySelector<HTMLElement>('.swatch');
    expect(chip?.style.getPropertyValue('--lm-colorswatch-color')).toBe('#aabbccff');
    expect(chip?.getAttribute('aria-hidden')).toBe('true');
  });

  it('exposes a labeled image when a label is provided', async () => {
    const swatch = createSwatch({ color: '#112233', label: 'Brand blue' });
    await swatch.updateComplete;

    const chip = swatch.shadowRoot?.querySelector<HTMLElement>('.swatch');
    expect(chip?.getAttribute('role')).toBe('img');
    expect(chip?.getAttribute('aria-label')).toBe('Brand blue');
  });

  it('exposes the disabled state without hiding the label', async () => {
    const swatch = createSwatch({ color: '#112233', label: 'Brand blue', disabled: true });
    await swatch.updateComplete;

    const chip = swatch.shadowRoot?.querySelector<HTMLElement>('.swatch');
    expect(chip?.getAttribute('aria-label')).toBe('Brand blue');
    expect(chip?.getAttribute('aria-disabled')).toBe('true');
  });

  it('shows the selected indicator', async () => {
    const swatch = createSwatch({ color: '#112233', selected: true });
    await swatch.updateComplete;

    expect(swatch.shadowRoot?.querySelector('.check')).not.toBeNull();
  });

  it('falls back to transparent for invalid colors', async () => {
    const swatch = createSwatch({ color: 'not-a-color' });
    await swatch.updateComplete;

    const chip = swatch.shadowRoot?.querySelector<HTMLElement>('.swatch');
    expect(chip?.style.getPropertyValue('--lm-colorswatch-color')).toBe('transparent');
  });
});
