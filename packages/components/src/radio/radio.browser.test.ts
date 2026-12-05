import { afterEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import '@lumbre-ui/tokens/tokens.css';
import './radio.js';
import type { LmRadio } from './radio.js';

function createRadio(): LmRadio {
  const main = document.createElement('main');
  const radio = document.createElement('lm-radio') as LmRadio;
  radio.label = 'Option';
  main.append(radio);
  document.body.append(main);
  return radio;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-radio in the browser', () => {
  it('exposes an accessible error state with its own message', async () => {
    const radio = createRadio();
    radio.invalid = true;
    radio.errorMessage = 'Choose another option.';
    await radio.updateComplete;

    const input = radio.shadowRoot?.querySelector('input');
    const error = radio.shadowRoot?.querySelector('.help.error');
    const box = radio.shadowRoot?.querySelector('.box') as HTMLElement;

    expect(input?.getAttribute('aria-invalid')).toBe('true');
    expect(input?.getAttribute('aria-describedby')).toBe(error?.id);
    expect(error?.textContent).toBe('Choose another option.');
    expect(getComputedStyle(box).borderColor).toBe('rgb(180, 35, 51)');
  });

  it('keeps aria-invalid without duplicating a group message', async () => {
    const radio = createRadio();
    radio.invalid = true;
    await radio.updateComplete;

    const input = radio.shadowRoot?.querySelector('input');
    expect(input?.getAttribute('aria-invalid')).toBe('true');
    expect(input?.hasAttribute('aria-describedby')).toBe(false);
    expect(radio.shadowRoot?.querySelector('.help.error')).toBeNull();
  });

  it('has no axe violations in error state', async () => {
    const radio = createRadio();
    radio.invalid = true;
    radio.errorMessage = 'Choose another option.';
    await radio.updateComplete;

    const results = await axe.run(document.body);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
});
