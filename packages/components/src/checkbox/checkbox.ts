import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, formFieldStyles, LumbreFormControl } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { checkboxStyles } from './checkbox.styles.js';

export type CheckboxSize = 'sm' | 'md' | 'lg';

/**
 * A checkbox with a label, help text and native form support.
 *
 * @summary Form-associated checkbox with a native input.
 *
 * @customElement lm-checkbox
 *
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The control and help text wrapper.
 * @part control - The checkbox and label row.
 * @part input - The native checkbox.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part help-text - The help or error message.
 *
 * @cssprop --lm-checkbox-size - Checkbox width and height.
 * @cssprop --lm-checkbox-bg - Unchecked background.
 * @cssprop --lm-checkbox-border - Unchecked border color.
 * @cssprop --lm-checkbox-accent - Checked background.
 *
 * @fires lm-change - Emitted when the checked state changes. `detail` contains `checked` and `value`.
 */
export class LmCheckbox extends LumbreFormControl {
  static styles = [formFieldStyles, checkboxStyles];

  static properties = {
    ...LumbreFormControl.properties,
    size: { type: String, reflect: true },
    checked: { type: Boolean, reflect: true },
    indeterminate: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: CheckboxSize;
  /** Checked state. */
  declare checked: boolean;
  /** Shows the indeterminate state. */
  declare indeterminate: boolean;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private defaultChecked = false;
  private initialised = false;
  private lastValidationMessage = '';

  constructor() {
    super();
    this.size = 'md';
    this.value = 'on';
    this.checked = false;
    this.indeterminate = false;
    this.ariaLabel = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();

    if (!this.initialised) {
      this.initialised = true;
      this.defaultChecked = this.hasAttribute('checked');
    }

    this.syncFormValue();
  }

  /** The associated form, when available. */
  get form(): HTMLFormElement | null {
    return this.formControl.form;
  }

  /** Current validity message. */
  get validationMessage(): string {
    return this.formControl.validationMessage;
  }

  private get input(): HTMLInputElement | null {
    return this.renderRoot?.querySelector('input');
  }

  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }

  override blur(): void {
    this.input?.blur();
  }

  override click(): void {
    this.input?.click();
  }

  setCustomValidity(message: string): void {
    this.invalid = message.length > 0;
    this.errorMessage = message;
    this.validate();
    this.requestUpdate();
  }

  protected override get inlineLabel(): boolean {
    return true;
  }

  protected override get isFieldInvalid(): boolean {
    return !(this.formControl.validity?.valid ?? true) || (this.required && !this.checked);
  }

  override formResetCallback(): void {
    this.checked = this.defaultChecked;
    this.indeterminate = false;
    this.field.reset();
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  override formStateRestoreCallback(state: string | File | FormData | null): void {
    this.checked = state !== null;
    this.indeterminate = false;
    this.field.reset();
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  override syncFormValue(): void {
    this.formControl.setFormValue(this.checked ? this.value : null);
  }

  protected override updated(changed: PropertyValues<this>): void {
    const previousMessage = this.lastValidationMessage;

    if (changed.has('checked') || changed.has('value') || changed.has('name')) {
      this.syncFormValue();
    }

    super.updated(changed);

    if (
      ['checked', 'required', 'invalid', 'errorMessage'].some((property) =>
        changed.has(property as keyof LmCheckbox),
      )
    ) {
      this.validate();
    }

    if (previousMessage !== this.lastValidationMessage && (this.field.touched || this.invalid)) {
      this.requestUpdate();
    }
  }

  private readonly handleChange = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    this.checked = input.checked;
    this.indeterminate = input.indeterminate;
    this.markTouched();
    this.syncFormValue();
    this.validate();
    this.emit('lm-change', { checked: this.checked, value: this.value });
  };

  protected override validate(): void {
    const flags: ValidityStateFlags = {};

    if (this.required && !this.checked) flags.valueMissing = true;
    if (this.invalid) flags.customError = true;

    let message = '';
    if (this.invalid) {
      message = this.errorMessage || msg('Invalid value', { id: 'checkbox.invalid' });
    } else if (flags.valueMissing) {
      message = this.errorMessage || msg('Please check this box.', { id: 'checkbox.valueMissing' });
    }

    this.lastValidationMessage = message;
    this.formControl.setValidity(flags, message, this.input ?? undefined);
  }

  protected override renderControl() {
    return html`<input
      part="input"
      class="checkbox ${this.field.invalid ? 'invalid' : ''}"
      type="checkbox"
      id=${this.field.id}
      name=${this.name}
      .value=${this.value}
      .checked=${this.checked}
      .indeterminate=${this.indeterminate}
      aria-label=${this.ariaLabel || nothing}
      aria-invalid=${this.field.invalid ? 'true' : nothing}
      aria-describedby=${this.field.describedBy || nothing}
      ?required=${this.required}
      ?disabled=${this.isDisabled}
      @change=${this.handleChange}
    />`;
  }
}

defineElement('lm-checkbox', LmCheckbox);

declare global {
  interface HTMLElementTagNameMap {
    'lm-checkbox': LmCheckbox;
  }
}
