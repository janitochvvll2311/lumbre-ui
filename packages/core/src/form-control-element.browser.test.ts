import { afterEach, describe, expect, it } from 'vitest';
import { html, nothing } from 'lit';
import axe from 'axe-core';
import { LumbreFormControl } from './form-control-element.js';
import { defineElement } from './define-element.js';
import { configureLumbreLocalization } from './i18n.js';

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
      ?disabled=${this.isDisabled}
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

    control.value = '9';
    await control.updateComplete;
    expect(new FormData(form).get('rating')).toBe('9');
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

  it('keeps checkValidity silent until the error is reported', async () => {
    const { control } = createControl();
    control.required = true;
    await control.updateComplete;

    expect(control.checkValidity()).toBe(false);
    await control.updateComplete;
    expect(control.shadowRoot?.querySelector('.help.error')).toBeNull();

    expect(control.reportValidity()).toBe(false);
    await control.updateComplete;
    expect(control.shadowRoot?.querySelector('.help.error')).not.toBeNull();
  });

  it('keeps a custom validity message across value changes', async () => {
    const { control } = createControl();
    control.setCustomValidity('Pick an odd number.');
    control.markTouched();
    await control.updateComplete;

    control.value = '4';
    await control.updateComplete;

    expect(control.checkValidity()).toBe(false);
    expect(control.shadowRoot?.querySelector('.help.error')?.textContent).toBe(
      'Pick an odd number.',
    );

    control.setCustomValidity('');
    await control.updateComplete;
    expect(control.checkValidity()).toBe(true);
  });

  it('restores required validity after clearing a custom message', async () => {
    const { control } = createControl();
    control.required = true;
    await control.updateComplete;

    control.setCustomValidity('Custom message.');
    expect(control.checkValidity()).toBe(false);

    control.setCustomValidity('');
    expect(control.checkValidity()).toBe(false);

    control.markTouched();
    await control.updateComplete;
    expect(control.shadowRoot?.querySelector('.help.error')?.textContent).toBe(
      'Please fill out this field.',
    );
  });

  it('revalidates before checking pending value changes', async () => {
    const { control } = createControl();
    await control.updateComplete;

    control.required = true;
    expect(control.checkValidity()).toBe(false);
  });

  it('maps the invalid prop to form validity', async () => {
    const { control } = createControl();
    control.invalid = true;
    control.errorMessage = 'Invalid value.';

    expect(control.checkValidity()).toBe(false);
    expect(control.reportValidity()).toBe(false);
  });

  it('reapplies the invalid state after a form reset', async () => {
    const { form, control } = createControl();
    control.invalid = true;
    control.errorMessage = 'Invalid value.';
    await control.updateComplete;

    expect(control.checkValidity()).toBe(false);

    const internals = (control as unknown as { formControl: { validity: ValidityState } })
      .formControl;
    form.reset();
    await control.updateComplete;

    expect(internals.validity.valid).toBe(false);
  });

  it('reapplies the invalid state after a state restore', async () => {
    const { control } = createControl();
    control.value = '5';
    control.invalid = true;
    await control.updateComplete;

    const internals = (control as unknown as { formControl: { validity: ValidityState } })
      .formControl;
    expect(internals.validity.valid).toBe(false);

    // Restoring the same value must not rely on a property change revalidating.
    control.formStateRestoreCallback('5');
    await control.updateComplete;

    expect(control.value).toBe('5');
    expect(internals.validity.valid).toBe(false);
  });

  it('refreshes the internals message when errorMessage changes', async () => {
    const { control } = createControl();
    control.invalid = true;
    control.errorMessage = 'First message.';
    await control.updateComplete;

    const internals = (control as unknown as { formControl: { validationMessage: string } })
      .formControl;
    expect(internals.validationMessage).toBe('First message.');

    control.errorMessage = 'Second message.';
    await control.updateComplete;
    expect(internals.validationMessage).toBe('Second message.');
  });

  it('inherits the disabled state from a fieldset', async () => {
    const main = document.createElement('main');
    const form = document.createElement('form');
    const fieldset = document.createElement('fieldset');
    fieldset.disabled = true;
    const control = document.createElement('test-form-control') as TestFormControl;
    control.name = 'rating';
    fieldset.append(control);
    form.append(fieldset);
    main.append(form);
    document.body.append(main);
    await control.updateComplete;

    expect(control.isDisabled).toBe(true);
    expect((control.shadowRoot?.querySelector('input') as HTMLInputElement).disabled).toBe(true);
  });

  it('revalidates the visible message when the locale changes', async () => {
    await configureLumbreLocalization({ locale: 'en' });
    const { control } = createControl();
    control.required = true;
    await control.updateComplete;

    control.reportValidity();
    await control.updateComplete;
    expect(control.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Please fill out this field.',
    );

    await configureLumbreLocalization({ locale: 'es' });
    await control.updateComplete;
    expect(control.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Completa este campo.',
    );

    await configureLumbreLocalization({ locale: 'en' });
  });

  it('has no axe violations in help and error states', async () => {
    const { control } = createControl();
    control.helpText = 'From 1 to 10.';
    control.required = true;
    await control.updateComplete;
    control.reportValidity();
    await control.updateComplete;

    const results = await axe.run(document.body);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
});
