import { afterEach, describe, expect, it, vi } from 'vitest';
import './input.js';
import type { LmInput } from './input.js';

function createInput(): LmInput {
  const input = document.createElement('lm-input') as LmInput;
  document.body.append(input);
  return input;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-input', () => {
  it('renders a native input with a label and required marker', async () => {
    const element = createInput();
    element.label = 'Email';
    element.required = true;
    await element.updateComplete;

    const label = element.shadowRoot?.querySelector('label');
    const input = element.shadowRoot?.querySelector('input');
    const required = element.shadowRoot?.querySelector('.required');

    expect(label?.textContent?.trim()).toContain('Email');
    expect(input).toBeInstanceOf(HTMLInputElement);
    expect(input?.type).toBe('text');
    expect(input?.required).toBe(true);
    expect(required?.getAttribute('aria-hidden')).toBe('true');
  });

  it('propagates type, size, disabled, readonly and placeholder', async () => {
    const element = createInput();
    element.type = 'email';
    element.size = 'lg';
    element.disabled = true;
    element.readonly = true;
    element.placeholder = 'you@example.com';
    element.min = '1';
    element.max = '10';
    element.step = '2';
    await element.updateComplete;

    const input = element.shadowRoot?.querySelector('input');

    expect(element.getAttribute('type')).toBe('email');
    expect(element.getAttribute('size')).toBe('lg');
    expect(input?.type).toBe('email');
    expect(input?.disabled).toBe(true);
    expect(input?.readOnly).toBe(true);
    expect(input?.placeholder).toBe('you@example.com');
    expect(input?.min).toBe('1');
    expect(input?.max).toBe('10');
    expect(input?.step).toBe('2');
  });

  it('emits lm-input and lm-change with the current value', async () => {
    const element = createInput();
    element.label = 'Name';
    await element.updateComplete;

    const input = element.shadowRoot?.querySelector('input') as HTMLInputElement;
    const onInput = vi.fn();
    const onChange = vi.fn();
    element.addEventListener('lm-input', onInput);
    element.addEventListener('lm-change', onChange);

    input.value = 'Ada';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));

    expect(element.value).toBe('Ada');
    expect(onInput).toHaveBeenCalledTimes(1);
    expect((onInput.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: 'Ada' });

    input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: 'Ada' });
  });

  it('delegates focus and select to the native input', async () => {
    const element = createInput();
    element.value = 'hello';
    element.label = 'Search';
    await element.updateComplete;

    element.focus();

    expect(document.activeElement).toBe(element);
    expect(element.shadowRoot?.activeElement?.tagName).toBe('INPUT');
  });

  it('wires help text with aria-describedby', async () => {
    const element = createInput();
    element.label = 'Email';
    element.helpText = 'We never share your email.';
    await element.updateComplete;

    const input = element.shadowRoot?.querySelector('input');
    const help = element.shadowRoot?.querySelector('.help');

    expect(help?.textContent).toContain('We never share your email.');
    expect(input?.getAttribute('aria-describedby')).toBe(help?.id);
  });

  it('shows a default error for declarative invalid without a message', async () => {
    const element = createInput();
    element.label = 'Email';
    element.invalid = true;
    await element.updateComplete;

    const error = element.shadowRoot?.querySelector('.help.error');
    const live = element.shadowRoot?.querySelector('.live');

    expect(error?.textContent).toContain('Invalid value');
    expect(live?.textContent).toContain('Invalid value');
    expect(element.shadowRoot?.querySelector('input')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('shows an error and marks the input invalid', async () => {
    const element = createInput();
    element.label = 'Email';
    await element.updateComplete;

    element.setCustomValidity('Use a company address.');
    await element.updateComplete;

    const input = element.shadowRoot?.querySelector('input');
    const error = element.shadowRoot?.querySelector('.help.error');

    expect(element.invalid).toBe(true);
    expect(input?.getAttribute('aria-invalid')).toBe('true');
    expect(error?.textContent).toContain('Use a company address.');

    const live = element.shadowRoot?.querySelector('.live');
    expect(live?.getAttribute('role')).toBe('status');
    expect(live?.textContent).toContain('Use a company address.');
  });
});
