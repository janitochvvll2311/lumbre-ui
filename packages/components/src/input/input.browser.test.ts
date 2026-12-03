import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import { userEvent } from 'vitest/browser';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './input.js';
import type { LmInput } from './input.js';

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

    expect(form.checkValidity()).toBe(false);
    expect(input.checkValidity()).toBe(false);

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

    input.pattern = '';
    expect(input.checkValidity()).toBe(true);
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
});
