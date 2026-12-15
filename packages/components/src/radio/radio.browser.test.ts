import { afterEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './radio.js';
import type { LmRadio } from './radio.js';
import { radioStyles } from './radio.styles.js';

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
  document.documentElement.removeAttribute('dir');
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

  it('supports RTL, forced colors, reduced motion and visual states across themes', async () => {
    document.documentElement.dir = 'rtl';
    const radio = createRadio();
    radio.checked = true;
    radio.size = 'lg';
    await radio.updateComplete;

    expect(radio.matches(':dir(rtl)')).toBe(true);
    expect(getComputedStyle(radio).direction).toBe('rtl');
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await radio.updateComplete;
      await expectAxeClean();
    }

    radio.disabled = true;
    await radio.updateComplete;
    const native = radio.shadowRoot?.querySelector('input') as HTMLInputElement;
    const label = radio.shadowRoot?.querySelector('.label') as HTMLElement;
    expect(native.disabled).toBe(true);
    expect(getComputedStyle(label).opacity).toBe('0.55');

    const styles = radioStyles.cssText;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('Highlight');
    expect(styles).toContain('ButtonText');
    expect(styles).toContain('Mark');
  });
});
