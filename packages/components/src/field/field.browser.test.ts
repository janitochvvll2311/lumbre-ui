import { afterEach, describe, expect, it } from 'vitest';
import { formFieldStyles } from '@lumbre-ui/core';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './field.js';
import type { LmField } from './field.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-field in the browser', () => {
  it('has no axe violations in light, dark and error states', async () => {
    const field = document.createElement('lm-field') as LmField;
    field.label = 'Email';
    field.helpText = 'We never share it.';
    field.innerHTML = '<input type="email" name="email" />';
    const main = document.createElement('main');
    main.append(field);
    document.body.append(main);
    await field.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await field.updateComplete;
      await expectAxeClean();
    }

    field.invalid = true;
    field.errorMessage = 'Enter a valid email.';
    await field.updateComplete;
    await expectAxeClean();
  });

  it('wires the label and description to the slotted control', async () => {
    const field = document.createElement('lm-field') as LmField;
    field.label = 'Email';
    field.helpText = 'We never share it.';
    field.innerHTML = '<input type="email" name="email" />';
    const main = document.createElement('main');
    main.append(field);
    document.body.append(main);
    await field.updateComplete;

    const input = field.querySelector('input')!;
    const label = field.shadowRoot?.querySelector<HTMLLabelElement>('[part~="label"]');
    expect(label?.htmlFor).toBe(input.id);
    expect(input.getAttribute('aria-describedby')).toBeTruthy();
  });

  it('supports RTL, forced colors and label activation states', async () => {
    document.documentElement.dir = 'rtl';
    const field = document.createElement('lm-field') as LmField;
    field.label = 'Subscribe';
    field.required = true;
    field.invalid = true;
    field.errorMessage = 'Accept to continue.';
    field.inline = true;
    field.innerHTML = '<input type="checkbox" />';
    const main = document.createElement('main');
    main.append(field);
    document.body.append(main);
    await field.updateComplete;

    const input = field.querySelector('input')!;
    const label = field.shadowRoot?.querySelector<HTMLLabelElement>('[part~="label"]');
    const row = field.shadowRoot?.querySelector<HTMLElement>('.control');
    expect(field.matches(':dir(rtl)')).toBe(true);
    expect(label?.htmlFor).toBe(input.id);
    expect(getComputedStyle(row as Element).display).toBe('flex');
    expect(input.getAttribute('aria-required')).toBe('true');
    expect(input.getAttribute('aria-invalid')).toBe('true');

    label?.click();
    await field.updateComplete;
    expect(input.checked).toBe(true);
    label?.click();
    expect(input.checked).toBe(false);

    const styles = formFieldStyles.cssText;
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('Mark');
    expect(styles).toContain('margin-inline-start');
    await expectAxeClean();
  });
});
