import { afterEach, describe, expect, it } from 'vitest';
import './spinner.js';
import type { LmSpinner } from './spinner.js';

function createSpinner(): LmSpinner {
  const spinner = document.createElement('lm-spinner') as LmSpinner;
  document.body.append(spinner);
  return spinner;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-spinner', () => {
  it('exposes a status with a default label', async () => {
    const spinner = createSpinner();
    await spinner.updateComplete;

    const base = spinner.shadowRoot?.querySelector('.base');
    expect(base?.getAttribute('role')).toBe('status');
    expect(base?.getAttribute('aria-label')).toBe('Loading');
  });

  it('accepts a custom label and size', async () => {
    const spinner = createSpinner();
    spinner.label = 'Saving';
    spinner.size = 'lg';
    await spinner.updateComplete;

    const base = spinner.shadowRoot?.querySelector('.base');
    expect(base?.getAttribute('aria-label')).toBe('Saving');
    expect(spinner.getAttribute('size')).toBe('lg');
  });
});
