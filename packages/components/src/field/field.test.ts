import { afterEach, describe, expect, it } from 'vitest';
import './field.js';
import type { LmField } from './field.js';

function createField(): LmField {
  const field = document.createElement('lm-field') as LmField;
  field.innerHTML = '<input type="text" />';
  document.body.append(field);
  return field;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-field', () => {
  it('wires a slotted native control to the label', async () => {
    const field = createField();
    field.label = 'Email';
    field.helpText = 'We never share it.';
    await field.updateComplete;

    const input = field.querySelector('input')!;
    const label = field.shadowRoot?.querySelector<HTMLLabelElement>('[part~="label"]');
    expect(input.id).not.toBe('');
    expect(label?.htmlFor).toBe(input.id);
    expect(input.getAttribute('aria-label')).toBe('Email');
    expect(input.getAttribute('aria-describedby')).toContain('lm-field-');
  });

  it('reflects invalid and required state on the control', async () => {
    const field = createField();
    field.label = 'Name';
    field.required = true;
    field.invalid = true;
    field.errorMessage = 'Name is required';
    await field.updateComplete;

    const input = field.querySelector('input')!;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-required')).toBe('true');
    expect(field.shadowRoot?.querySelector('[part~="help-text"]')?.textContent).toContain(
      'Name is required',
    );
  });

  it('keeps label activation working after disconnecting and reconnecting', async () => {
    const field = document.createElement('lm-field') as LmField;
    field.label = 'Subscribe';
    field.innerHTML = '<input type="checkbox" />';
    document.body.append(field);
    await field.updateComplete;

    field.remove();
    document.body.append(field);
    await field.updateComplete;

    const input = field.querySelector('input')!;
    const label = field.shadowRoot?.querySelector<HTMLLabelElement>('[part~="label"]');
    label?.click();
    expect(input.checked).toBe(true);
  });

  it('labels a custom element through aria-label', async () => {
    const field = document.createElement('lm-field') as LmField;
    field.label = 'Rating';
    field.innerHTML = '<div role="slider"></div>';
    document.body.append(field);
    await field.updateComplete;

    const control = field.querySelector<HTMLElement>('[role="slider"]')!;
    expect(control.id).not.toBe('');
    expect(control.getAttribute('aria-label')).toBe('Rating');
  });
});
