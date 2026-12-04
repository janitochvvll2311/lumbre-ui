import { afterEach, describe, expect, it } from 'vitest';
import { html, nothing } from 'lit';
import axe from 'axe-core';
import { LumbreElement } from './lumbre-element.js';
import { defineElement } from './define-element.js';
import { FormFieldController, formFieldStyles, renderFormField } from './form-field.js';

class TestFormField extends LumbreElement {
  static styles = formFieldStyles;

  static properties = {
    label: { type: String },
    helpText: { attribute: 'help-text', type: String },
    errorMessage: { attribute: 'error-message', type: String },
    required: { type: Boolean },
    invalid: { type: Boolean },
    value: { type: String },
    inline: { type: Boolean },
  };

  declare label: string;
  declare helpText: string;
  declare errorMessage: string;
  declare required: boolean;
  declare invalid: boolean;
  declare value: string;
  declare inline: boolean;

  readonly field = new FormFieldController(this, {
    idPrefix: 'test-browser-field',
    isInvalid: () => this.required && !this.value,
    validationMessage: () => 'Please fill out this field.',
  });

  constructor() {
    super();
    this.label = 'Name';
    this.helpText = '';
    this.errorMessage = '';
    this.required = false;
    this.invalid = false;
    this.value = '';
    this.inline = false;
  }

  protected render() {
    const control = html`<input
      part="input"
      id=${this.field.id}
      aria-invalid=${this.field.invalid ? 'true' : nothing}
      aria-describedby=${this.field.describedBy || nothing}
      ?required=${this.required}
      @blur=${() => {
        this.field.markTouched();
        this.requestUpdate();
      }}
    />`;

    return renderFormField({ field: this.field, control, inline: this.inline });
  }
}

defineElement('test-form-field', TestFormField);

function createField(): TestFormField {
  const main = document.createElement('main');
  const field = document.createElement('test-form-field') as TestFormField;
  main.append(field);
  document.body.append(main);
  return field;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('renderFormField in the browser', () => {
  it('renders the label, help and live region', async () => {
    const field = createField();
    field.helpText = 'We never share it.';
    await field.updateComplete;

    const label = field.shadowRoot?.querySelector('label');
    const input = field.shadowRoot?.querySelector('input');
    const help = field.shadowRoot?.querySelector('.help');

    expect(label?.textContent).toContain('Name');
    expect(label?.getAttribute('for')).toBe(field.field.id);
    expect(help?.textContent).toContain('We never share it.');
    expect(help?.getAttribute('id')).toBe(field.field.helpId);
    expect(input?.getAttribute('aria-describedby')).toBe(field.field.helpId);
    expect(field.shadowRoot?.querySelector('[role="status"]')).not.toBeNull();
  });

  it('shows the error, marks the control invalid and keeps the live region in sync', async () => {
    const field = createField();
    field.required = true;
    await field.updateComplete;

    const input = field.shadowRoot?.querySelector('input');
    input?.dispatchEvent(new FocusEvent('blur'));
    await field.updateComplete;

    const error = field.shadowRoot?.querySelector('.help.error');
    expect(error?.textContent).toBe('Please fill out this field.');
    expect(error?.getAttribute('id')).toBe(field.field.errorId);
    expect(input?.getAttribute('aria-invalid')).toBe('true');
    expect(input?.getAttribute('aria-describedby')).toBe(field.field.errorId);
    expect(field.shadowRoot?.querySelector('[role="status"]')?.textContent).toBe(
      'Please fill out this field.',
    );
  });

  it('places the label beside the control when inline', async () => {
    const field = createField();
    field.inline = true;
    await field.updateComplete;

    const control = field.shadowRoot?.querySelector('.control') as HTMLElement;
    expect(control?.querySelector('label')).not.toBeNull();
    expect(control?.querySelector('input')).not.toBeNull();
    expect(getComputedStyle(control).display).toBe('flex');
    expect(getComputedStyle(control).columnGap).toBe('8px');
  });

  it('has no axe violations with help and error states', async () => {
    const field = createField();
    field.helpText = 'We never share it.';
    field.required = true;
    await field.updateComplete;

    const results = await axe.run(document.body);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
});
