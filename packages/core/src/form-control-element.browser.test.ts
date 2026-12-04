import { afterEach, describe, expect, it } from 'vitest';
import { html, nothing } from 'lit';
import axe from 'axe-core';
import { LumbreFormControl } from './form-control-element.js';
import { defineElement } from './define-element.js';

class TestFormControl extends LumbreFormControl {
  constructor() {
    super();
    this.label = 'Rating';
  }

  protected renderControl() {
    return html`<input
      part="input"
      id=${this.field.id}
      type="number"
      .value=${this.value}
      ?required=${this.required}
      ?disabled=${this.disabled}
      aria-invalid=${this.field.invalid ? 'true' : nothing}
      aria-describedby=${this.field.describedBy || nothing}
      @input=${this.handleInput}
      @blur=${this.markTouched}
    />`;
  }

  private readonly handleInput = (event: Event): void => {
    this.value = (event.target as HTMLInputElement).value;
    this.syncFormValue();
    this.validate();
  };
}

defineElement('test-form-control', TestFormControl);

function createControl(): { form: HTMLFormElement; control: TestFormControl } {
  const main = document.createElement('main');
  const form = document.createElement('form');
  const control = document.createElement('test-form-control') as TestFormControl;
  control.name = 'rating';
  form.append(control);
  main.append(form);
  document.body.append(main);
  return { form, control };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('LumbreFormControl in the browser', () => {
  it('renders the standard field and participates in the form', async () => {
    const { form, control } = createControl();
    await control.updateComplete;

    expect(control.shadowRoot?.querySelector('label')?.textContent).toContain('Rating');

    const input = control.shadowRoot?.querySelector('input') as HTMLInputElement;
    input.value = '5';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await control.updateComplete;

    expect(new FormData(form).get('rating')).toBe('5');
  });

  it('shows the required error after native form validation', async () => {
    const { form, control } = createControl();
    control.required = true;
    await control.updateComplete;

    expect(form.reportValidity()).toBe(false);
    await control.updateComplete;

    const error = control.shadowRoot?.querySelector('.help.error');
    const input = control.shadowRoot?.querySelector('input');
    expect(error?.textContent).toBe('Please fill out this field.');
    expect(input?.getAttribute('aria-invalid')).toBe('true');
    expect(input?.getAttribute('aria-describedby')).toBe(
      control.shadowRoot?.querySelector('.help')?.id,
    );
  });

  it('resets value and field state with the form', async () => {
    const { form, control } = createControl();
    await control.updateComplete;
    const input = control.shadowRoot?.querySelector('input') as HTMLInputElement;
    input.value = '7';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await control.updateComplete;
    expect(control.value).toBe('7');

    form.reset();
    await control.updateComplete;

    expect(control.value).toBe('');
    expect((control.shadowRoot?.querySelector('input') as HTMLInputElement).value).toBe('');
  });

  it('has no axe violations in help and error states', async () => {
    const { control } = createControl();
    control.helpText = 'From 1 to 10.';
    control.required = true;
    await control.updateComplete;

    const results = await axe.run(document.body);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
});
