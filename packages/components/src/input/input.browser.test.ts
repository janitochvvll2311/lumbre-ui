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

  it('blocks submission when required and clears the error once filled', async () => {
    const form = document.createElement('form');
    const input = document.createElement('lm-input') as LmInput;
    input.label = 'Email';
    input.name = 'email';
    input.required = true;
    form.append(input);
    document.body.append(form);
    await input.updateComplete;

    form.addEventListener('submit', (event) => event.preventDefault());

    expect(form.checkValidity()).toBe(false);
    expect(input.checkValidity()).toBe(false);

    input.reportValidity();
    await input.updateComplete;

    const native = input.shadowRoot?.querySelector('input');
    const error = input.shadowRoot?.querySelector('.help.error');

    expect(native?.getAttribute('aria-invalid')).toBe('true');
    expect(error).not.toBeNull();

    input.focus();
    await userEvent.keyboard('ada@example.com');
    await input.updateComplete;

    expect(form.checkValidity()).toBe(true);
    expect(input.shadowRoot?.querySelector('.help.error')).toBeNull();
  });
});
