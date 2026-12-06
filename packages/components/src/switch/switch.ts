import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, formFieldStyles, LumbreFormControl } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { switchStyles } from './switch.styles.js';

export type SwitchSize = 'sm' | 'md' | 'lg';

/**
 * A switch for boolean settings, with a label, help text and native form support.
 *
 * @summary Form-associated switch built on a native checkbox with `role="switch"`.
 *
 * @customElement lm-switch
 *
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The control and help text wrapper.
 * @part control - The switch and label row.
 * @part input - The native checkbox with switch semantics.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part help-text - The help or error message.
 *
 * @cssprop --lm-switch-width - Track width.
 * @cssprop --lm-switch-height - Track height.
 * @cssprop --lm-switch-off - Unchecked track color.
 * @cssprop --lm-switch-on - Checked track color.
 *
 * @fires lm-change - Emitted when the checked state changes. `detail` contains `checked` and `value`.
 */
export class LmSwitch extends LumbreFormControl {
  static styles = [formFieldStyles, switchStyles];

  static properties = {
    ...LumbreFormControl.properties,
    size: { type: String, reflect: true },
    checked: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: SwitchSize;
  /** Checked state. */
  declare checked: boolean;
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
    this.field.reset();
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  override formStateRestoreCallback(state: string | File | FormData | null): void {
    this.checked = state !== null;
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
        changed.has(property as keyof LmSwitch),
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
      message = this.errorMessage || msg('Invalid value', { id: 'switch.invalid' });
    } else if (flags.valueMissing) {
      message =
        this.errorMessage || msg('Please enable this switch.', { id: 'switch.valueMissing' });
    }

    this.lastValidationMessage = message;
    this.formControl.setValidity(flags, message, this.input ?? undefined);
  }

  protected override renderControl() {
    return html`<input
      part="input"
      class="switch ${this.field.invalid ? 'invalid' : ''}"
      type="checkbox"
      role="switch"
      id=${this.field.id}
      name=${this.name}
      .value=${this.value}
      .checked=${this.checked}
      aria-checked=${this.checked ? 'true' : 'false'}
      aria-label=${this.ariaLabel || nothing}
      aria-invalid=${this.field.invalid ? 'true' : nothing}
      aria-describedby=${this.field.describedBy || nothing}
      ?required=${this.required}
      ?disabled=${this.isDisabled}
      @change=${this.handleChange}
    />`;
  }
}

defineElement('lm-switch', LmSwitch);

declare global {
  interface HTMLElementTagNameMap {
    'lm-switch': LmSwitch;
  }
}
