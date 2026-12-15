import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { userEvent } from 'vitest/browser';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '../icon/index.js';
import './input.js';
import type { LmInput } from './input.js';
import { inputStyles } from './input.styles.js';

function createInput(): LmInput {
  const main = document.createElement('main');
  const input = document.createElement('lm-input') as LmInput;
  input.label = 'Email';
  main.append(input);
  document.body.append(main);
  return input;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-input in the browser', () => {
  it('has no axe violations in light, dark and invalid states', async () => {
    const input = createInput();
    input.helpText = 'We never share your email.';
    await input.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await input.updateComplete;

      const results = await axe.run(document.body);
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    }

    input.setCustomValidity('Use a company address.');
    await input.updateComplete;

    const invalidResults = await axe.run(document.body);
    expect(invalidResults.violations, JSON.stringify(invalidResults.violations, null, 2)).toEqual(
      [],
    );
  });

  it('accepts keyboard input and emits lm-input', async () => {
    const input = createInput();
    await input.updateComplete;

    const onInput = vi.fn();
    input.addEventListener('lm-input', onInput);

    input.focus();
    await userEvent.keyboard('ada@example.com');

    const native = input.shadowRoot?.querySelector('input');
    expect(document.activeElement).toBe(input);
    expect(native?.value).toBe('ada@example.com');
    expect(input.value).toBe('ada@example.com');
    expect(onInput).toHaveBeenCalled();
    expect((onInput.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: 'ada@example.com',
    });
  });

  it('participates in form submission and reset', async () => {
    const form = document.createElement('form');
    const input = document.createElement('lm-input') as LmInput;
    input.label = 'Email';
    input.name = 'email';
    input.setAttribute('value', 'initial@example.com');
    form.append(input);
    document.body.append(form);
    await input.updateComplete;

    expect(input.value).toBe('initial@example.com');
    expect(new FormData(form).get('email')).toBe('initial@example.com');

    input.value = 'changed@example.com';
    await input.updateComplete;
    expect(new FormData(form).get('email')).toBe('changed@example.com');

    form.reset();
    await input.updateComplete;
    expect(input.value).toBe('initial@example.com');
    expect(new FormData(form).get('email')).toBe('initial@example.com');
  });

  it('shows the error when a real form submit is blocked', async () => {
    const form = document.createElement('form');
    const input = document.createElement('lm-input') as LmInput;
    input.label = 'Email';
    input.name = 'email';
    input.required = true;
    form.append(input);
    document.body.append(form);
    await input.updateComplete;

    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', onSubmit);

    expect(input.shadowRoot?.querySelector('.help.error')).toBeNull();

    form.requestSubmit();
    await input.updateComplete;

    const native = input.shadowRoot?.querySelector('input');
    const error = input.shadowRoot?.querySelector('.help.error');

    expect(onSubmit).not.toHaveBeenCalled();
    expect(native?.getAttribute('aria-invalid')).toBe('true');
    expect(error).not.toBeNull();

    input.focus();
    await userEvent.keyboard('ada@example.com');
    await input.updateComplete;

    expect(form.checkValidity()).toBe(true);
    expect(input.shadowRoot?.querySelector('.help.error')).toBeNull();

    form.requestSubmit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('validates immediately after property changes', async () => {
    const input = createInput();
    await input.updateComplete;

    input.value = 'ada@example.com';
    input.required = true;
    input.pattern = '[0-9]+';

    expect(input.checkValidity()).toBe(false);
    await input.updateComplete;

    expect(input.shadowRoot?.querySelector('.help.error')).toBeNull();
    expect(input.shadowRoot?.querySelector('input')?.getAttribute('aria-invalid')).toBeNull();

    input.pattern = '';
    expect(input.checkValidity()).toBe(true);

    input.value = '';
    expect(input.checkValidity()).toBe(false);
    await input.updateComplete;

    input.reportValidity();
    await input.updateComplete;
    expect(input.shadowRoot?.querySelector('.help.error')).not.toBeNull();
  });

  it('keeps prefix and suffix elements without text', async () => {
    const input = createInput();
    const prefix = document.createElement('lm-icon');
    prefix.setAttribute('slot', 'prefix');
    prefix.setAttribute('name', 'search');
    const suffix = document.createElement('lm-icon');
    suffix.setAttribute('slot', 'suffix');
    suffix.setAttribute('name', 'check');
    input.append(prefix, suffix);

    await new Promise((resolve) => setTimeout(resolve, 0));
    await input.updateComplete;

    expect(input.shadowRoot?.querySelector('.prefix')).not.toBeNull();
    expect(input.shadowRoot?.querySelector('.suffix')).not.toBeNull();

    const prefixSlot = input.shadowRoot?.querySelector<HTMLSlotElement>('.prefix slot');
    const suffixSlot = input.shadowRoot?.querySelector<HTMLSlotElement>('.suffix slot');

    expect(prefixSlot?.assignedElements()).toHaveLength(1);
    expect(suffixSlot?.assignedElements()).toHaveLength(1);
    expect(getComputedStyle(prefixSlot as HTMLSlotElement).display).not.toBe('none');
  });

  it('does not reserve gap space when prefix and suffix are empty', async () => {
    const input = createInput();
    await input.updateComplete;

    const control = input.shadowRoot?.querySelector('.control');
    const native = input.shadowRoot?.querySelector('input');

    const controlRect = control?.getBoundingClientRect();
    const inputRect = native?.getBoundingClientRect();

    expect(inputRect?.left).toBeDefined();
    expect(controlRect?.left).toBeDefined();
    expect((inputRect?.left ?? 0) - (controlRect?.left ?? 0)).toBeLessThan(16);
  });

  it('localizes the required message', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    const input = createInput();
    input.required = true;
    await input.updateComplete;

    input.reportValidity();
    await input.updateComplete;
    expect(input.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Completa este campo.',
    );

    await configureLumbreLocalization({ locale: 'en' });
  });

  it('supports RTL layout, responsive widths, states and accessibility CSS', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const input = createInput();
    const prefix = document.createElement('span');
    prefix.slot = 'prefix';
    prefix.textContent = '+';
    const suffix = document.createElement('span');
    suffix.slot = 'suffix';
    suffix.textContent = '@';
    input.append(prefix, suffix);
    input.helpText = 'Ayuda';
    await new Promise((resolve) => setTimeout(resolve, 0));

    const native = input.shadowRoot?.querySelector('input') as HTMLInputElement;
    input.disabled = true;
    input.setAttribute('invalid', '');
    input.errorMessage = 'Error';
    await input.updateComplete;

    expect(input.matches(':dir(rtl)')).toBe(true);
    expect(native.disabled).toBe(true);
    expect(input.getBoundingClientRect().width).toBeGreaterThan(200);
    expect(input.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    expect(prefix.getBoundingClientRect().left).toBeGreaterThan(
      suffix.getBoundingClientRect().left,
    );

    input.disabled = false;
    input.readonly = true;
    await input.updateComplete;
    expect(native.readOnly).toBe(true);
    expect(native.getAttribute('aria-invalid')).toBe('true');
    expect(input.shadowRoot?.querySelector('.help.error')?.textContent).toBe('Error');

    const styles = inputStyles.cssText;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('ButtonText');
    expect(styles).toContain('Mark');
    expect(styles).toContain('padding-inline');
  });
});
