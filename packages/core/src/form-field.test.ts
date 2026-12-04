import { afterEach, describe, expect, it } from 'vitest';
import { LitElement } from 'lit';
import { defineElement } from './define-element.js';
import { FormFieldController } from './form-field.js';

class TestField extends LitElement {
  static properties = {
    label: { type: String },
    helpText: { attribute: 'help-text', type: String },
    errorMessage: { attribute: 'error-message', type: String },
    required: { type: Boolean },
    invalid: { type: Boolean },
    value: { type: String },
  };

  declare label: string;
  declare helpText: string;
  declare errorMessage: string;
  declare required: boolean;
  declare invalid: boolean;
  declare value: string;

  message = '';

  readonly field = new FormFieldController(this, {
    idPrefix: 'test-field',
    isInvalid: () => this.required && !this.value,
    validationMessage: () => this.message,
    invalidMessage: 'This field is required.',
  });

  constructor() {
    super();
    this.label = 'Name';
    this.helpText = '';
    this.errorMessage = '';
    this.required = false;
    this.invalid = false;
    this.value = '';
  }
}

defineElement('test-form-field-unit', TestField);

function createField(): TestField {
  const field = document.createElement('test-form-field-unit') as TestField;
  document.body.append(field);
  return field;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('FormFieldController', () => {
  it('generates stable ids for the control, label, help and error', () => {
    const host = createField();
    const { field } = host;

    expect(field.id).toMatch(/^test-field-\d+$/);
    expect(field.labelId).toBe(`${field.id}-label`);
    expect(field.helpId).toBe(`${field.id}-help`);
    expect(field.errorId).toBe(`${field.id}-error`);
  });

  it('starts valid and wires help text', async () => {
    const host = createField();
    host.helpText = 'We never share it.';
    await host.updateComplete;

    expect(host.field.invalid).toBe(false);
    expect(host.field.errorText).toBe('');
    expect(host.field.helpVisible).toBe(true);
    expect(host.field.describedBy).toBe(host.field.helpId);
  });

  it('becomes invalid when touched and the control reports invalid', async () => {
    const host = createField();
    host.required = true;
    await host.updateComplete;

    expect(host.field.invalid).toBe(false);

    host.field.markTouched();
    await host.updateComplete;

    expect(host.field.touched).toBe(true);
    expect(host.field.invalid).toBe(true);
    expect(host.field.errorText).toBe('This field is required.');
    expect(host.field.describedBy).toBe(host.field.errorId);
  });

  it('prefers the explicit error message over the validation message', async () => {
    const host = createField();
    host.required = true;
    host.invalid = true;
    host.message = 'Native message';
    host.errorMessage = 'Custom message';
    await host.updateComplete;

    expect(host.field.errorText).toBe('Custom message');

    host.errorMessage = '';
    await host.updateComplete;
    expect(host.field.errorText).toBe('Native message');
  });

  it('tolerates a host with uninitialized help text', () => {
    const host = createField();
    host.helpText = undefined as unknown as string;
    expect(host.field.helpVisible).toBe(false);
  });

  it('tracks help slot content and clears state on reset', async () => {
    const host = createField();
    const slot = {
      assignedNodes: () => [document.createTextNode('Slotted help')],
    } as unknown as HTMLSlotElement;

    host.field.handleHelpSlot({ target: slot } as unknown as Event);
    await host.updateComplete;
    expect(host.field.hasHelpSlot).toBe(true);
    expect(host.field.helpVisible).toBe(true);

    host.field.markTouched();
    host.field.reset();
    await host.updateComplete;

    expect(host.field.touched).toBe(false);
    expect(host.field.hasHelpSlot).toBe(false);
  });
});
