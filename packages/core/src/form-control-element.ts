import type { CSSResultGroup, PropertyValues } from 'lit';
import { LumbreElement } from './lumbre-element.js';
import { FormControlController, type FormControlControllerOptions } from './form-control.js';
import { FormFieldController, formFieldStyles, renderFormField } from './form-field.js';
import { enableLocaleUpdates, msg } from './i18n.js';

/**
 * Base class for form-associated custom controls.
 *
 * It composes `FormControlController` and `FormFieldController`, implements the
 * form callbacks and renders the standard field chrome. Subclasses implement
 * `renderControl()` and call `syncFormValue()`/`validate()` when the value
 * changes.
 *
 * ```ts
 * class LmRating extends LumbreFormControl {
 *   protected renderControl() {
 *     return html`<input ...>`;
 *   }
 * }
 * ```
 */
export abstract class LumbreFormControl extends LumbreElement {
  static formAssociated = true;
  static styles: CSSResultGroup = formFieldStyles;

  static properties = {
    name: { type: String, reflect: true },
    value: { type: String },
    disabled: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    label: { type: String },
    helpText: { attribute: 'help-text', type: String },
    errorMessage: { attribute: 'error-message', type: String },
    invalid: { type: Boolean, reflect: true },
  };

  /** Form field name. */
  declare name: string;
  /** Form field value. */
  declare value: string;
  /** Disables interaction and form participation. */
  declare disabled: boolean;
  /** Marks the control as required. */
  declare required: boolean;
  /** Visible label. */
  declare label: string;
  /** Help text shown below the control. */
  declare helpText: string;
  /** Error message shown when the control is invalid. */
  declare errorMessage: string;
  /** Forces the invalid state. */
  declare invalid: boolean;

  protected readonly formControl: FormControlController;
  protected readonly field: FormFieldController;

  private customValidityMessage = '';
  private suppressInvalidEvent = false;

  constructor(options: FormControlControllerOptions = {}) {
    super();

    this.name = '';
    this.value = '';
    this.disabled = false;
    this.required = false;
    this.label = '';
    this.helpText = '';
    this.errorMessage = '';
    this.invalid = false;

    this.formControl = new FormControlController(this, options);
    this.field = new FormFieldController(this, {
      idPrefix: 'lm-field',
      isInvalid: () => this.isFieldInvalid,
      validationMessage: () => this.formControl.validationMessage,
    });

    this.addEventListener('invalid', this.handleInvalid);
    enableLocaleUpdates(this, () => this.validate());
  }

  private readonly handleInvalid = (): void => {
    if (this.suppressInvalidEvent) return;
    this.field.markTouched();
  };

  /** Effective disabled state, including a disabled fieldset/form. */
  get isDisabled(): boolean {
    return this.formControl.disabled;
  }

  /** Control-specific invalid state, combined with `invalid` and `touched`. */
  protected get isFieldInvalid(): boolean {
    const internalsInvalid = !(this.formControl.validity?.valid ?? true);
    return internalsInvalid || (this.required && !this.value);
  }

  /** Renders the label beside the control instead of above it. */
  protected get inlineLabel(): boolean {
    return false;
  }

  /** Subclasses render their native control here. */
  protected abstract renderControl(): unknown;

  /** Applies the form validity rules. Override for custom validity mapping. */
  protected validate(): void {
    this.formControl.validate();
    if (this.customValidityMessage) {
      this.formControl.setValidity({ customError: true }, this.customValidityMessage);
    } else if (this.invalid) {
      this.formControl.setValidity(
        { customError: true },
        this.errorMessage || msg('Invalid value', { id: 'form.invalid' }),
      );
    }
  }

  /** Pushes the current value into the form. */
  protected syncFormValue(): void {
    this.formControl.sync();
  }

  /** Marks the field as touched so validation errors become visible. */
  markTouched(): void {
    this.field.markTouched();
  }

  checkValidity(): boolean {
    this.validate();
    this.suppressInvalidEvent = true;
    try {
      return this.formControl.checkValidity();
    } finally {
      this.suppressInvalidEvent = false;
    }
  }

  reportValidity(): boolean {
    this.validate();
    this.field.markTouched();
    return this.formControl.reportValidity();
  }

  setCustomValidity(message: string): void {
    this.customValidityMessage = message;
    this.validate();
    this.requestUpdate();
  }

  formResetCallback(): void {
    this.customValidityMessage = '';
    this.field.reset();
    this.formControl.reset();
    this.validate();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.field.reset();
    this.formControl.restore(state);
    this.validate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.formControl.formDisabledCallback(disabled);
  }

  protected override firstUpdated(): void {
    this.validate();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated?.(changed);
    if (changed.has('value')) this.syncFormValue();
    if (
      changed.has('invalid') ||
      changed.has('required') ||
      changed.has('value') ||
      changed.has('errorMessage')
    ) {
      this.validate();
    }
  }

  protected override render() {
    return renderFormField({
      field: this.field,
      control: this.renderControl(),
      inline: this.inlineLabel,
      disabled: this.isDisabled,
    });
  }
}
