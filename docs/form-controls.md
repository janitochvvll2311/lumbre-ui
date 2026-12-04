# Form controls

Status: **normative** for form-associated components.

`FormControlController` centralizes the `ElementInternals` plumbing used by `lm-input`, `lm-select`, `lm-checkbox` and the rest of the form controls.

## Host requirements

The component must:

- set `static formAssociated = true`;
- expose `name`, `value`, `disabled` and `required`;
- delegate the form callbacks to the controller;
- call `sync()` when the value changes and `validate()` when validation runs.

```ts
import { html } from 'lit';
import { FormControlController, LumbreElement } from '@lumbre-ui/core';

export class LmInput extends LumbreElement {
  static formAssociated = true;

  static properties = {
    name: { type: String },
    value: { type: String },
    disabled: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
  };

  declare name: string;
  declare value: string;
  declare disabled: boolean;
  declare required: boolean;

  private formControl = new FormControlController(this);

  constructor() {
    super();
    this.name = '';
    this.value = '';
    this.disabled = false;
    this.required = false;
  }

  formResetCallback(): void {
    this.formControl.reset();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.formControl.restore(state);
  }

  formDisabledCallback(disabled: boolean): void {
    this.formControl.formDisabledCallback(disabled);
  }

  private handleInput(event: InputEvent): void {
    this.value = (event.target as HTMLInputElement).value;
    this.formControl.sync();
    this.formControl.validate();
  }

  protected render() {
    return html`<input .value=${this.value} @input=${this.handleInput} />`;
  }
}
```

## API

| Member                   | Description                                        |
| ------------------------ | -------------------------------------------------- |
| `form`                   | Associated form, with a `closest('form')` fallback |
| `elementInternals`       | `ElementInternals` when the browser supports it    |
| `validity`               | Current `ValidityState` or `null`                  |
| `validationMessage`      | Current validation message                         |
| `willValidate`           | Whether the control participates in validation     |
| `disabled`               | `disabled` prop or form-disabled state             |
| `defaultValue`           | Initial value used by reset                        |
| `sync()`                 | Pushes `value` into the form                       |
| `validate()`             | Applies the required/value-missing rule            |
| `setValidity()`          | Sets custom validity and updates `:state(invalid)` |
| `setFormValue()`         | Sets a custom form value (File, FormData, string)  |
| `checkValidity()`        | Runs native validation                             |
| `reportValidity()`       | Runs native validation and reports the message     |
| `reset()`                | Restores the default value                         |
| `restore()`              | Restores a string state                            |
| `formDisabledCallback()` | Tracks form-disabled state                         |

## Custom states

After validation the controller toggles:

- `:state(invalid)` when the control is invalid;
- `:state(valid)` when it is valid.

Components can style those states in shadow CSS.

## Notes

- `attachInternals()` is guarded: in environments without support the controller falls back to `closest('form')`.
- Custom validation should call `setValidity()` after `sync()`.
- The controller does not render or manage focus; that belongs to the component.
- Browser tests are required for real form submission and validation.

## Building your own control

Extend `LumbreFormControl` and implement `renderControl()`. The base handles
form association, the form callbacks, validity, reset/restore and the standard
label/help/error chrome.

```ts
import { html, nothing } from 'lit';
import { LumbreFormControl } from '@lumbre-ui/core';

class LmRating extends LumbreFormControl {
  constructor() {
    super();
    this.label = 'Rating';
    this.value = '3';
  }

  protected renderControl() {
    return html`<input
      id=${this.field.id}
      type="number"
      min="1"
      max="5"
      .value=${this.value}
      ?required=${this.required}
      ?disabled=${this.isDisabled}
      aria-invalid=${this.field.invalid ? 'true' : nothing}
      aria-describedby=${this.field.describedBy || nothing}
      @input=${this.handleInput}
      @blur=${this.markTouched}
    />`;
  }

  private handleInput(event: InputEvent) {
    this.value = (event.target as HTMLInputElement).value;
    this.syncFormValue();
    this.validate();
  }
}
```

Call `syncFormValue()` after every value change and `validate()` after changing
the value or the validity rules. Override `isFieldInvalid` for controls whose
invalid state is not `required && !value` (checkbox, switch, radio group).
Override `inlineLabel` when the label must sit beside the control. Use
`this.isDisabled` for the native `disabled` attribute so a disabled fieldset or
form also disables the control.

The base includes `formFieldStyles` through `static styles`. If you override
styles, compose them with `LumbreFormControl.styles`:

```ts
static styles = [LumbreFormControl.styles, myStyles];
```

`setCustomValidity()` messages persist across value changes and are reapplied
by the base `validate()`. Override `validate()` carefully: call
`super.validate()` or reapply your custom validity.

For full control over the markup, use `FormFieldController` and
`renderFormField` directly instead of the base class.

## Related

- [API guidelines](./api-guidelines.md)
- [Accessibility](./accessibility.md)
- [SSR](./ssr.md)
