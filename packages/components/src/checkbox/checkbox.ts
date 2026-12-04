import { html, nothing, type PropertyValues } from 'lit';
import { createId, defineElement, FormControlController, LumbreElement } from '@lumbre-ui/core';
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
export class LmCheckbox extends LumbreElement {
  static formAssociated = true;

  static styles = checkboxStyles;

  static properties = {
    size: { type: String, reflect: true },
    name: { type: String, reflect: true },
    value: { type: String },
    checked: { type: Boolean, reflect: true },
    indeterminate: { type: Boolean },
    label: { type: String },
    helpText: { attribute: 'help-text', type: String },
    errorMessage: { attribute: 'error-message', type: String },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: CheckboxSize;
  /** Form field name. */
  declare name: string;
  /** Value submitted when checked. */
  declare value: string;
  /** Checked state. */
  declare checked: boolean;
  /** Shows the indeterminate state. */
  declare indeterminate: boolean;
  /** Visible label. */
  declare label: string;
  /** Help text shown below the control. */
  declare helpText: string;
  /** Error message shown when the field is invalid. */
  declare errorMessage: string;
  /** Whether at least one checkbox in the group is required. */
  declare required: boolean;
  /** Disables interaction and form submission. */
  declare disabled: boolean;
  /** Forces the invalid state and message. */
  declare invalid: boolean;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private defaultChecked = false;
  private initialised = false;
  private readonly formControl = new FormControlController(this);
  private readonly generatedId = createId('lm-checkbox');
  private touched = false;
  private hasHelpSlot = false;
  private lastValidationMessage = '';
  private suppressInvalidEvent = false;

  constructor() {
    super();
    this.size = 'md';
    this.name = '';
    this.value = 'on';
    this.checked = false;
    this.indeterminate = false;
    this.label = '';
    this.helpText = '';
    this.errorMessage = '';
    this.required = false;
    this.disabled = false;
    this.invalid = false;
    this.ariaLabel = '';
    this.addEventListener('invalid', this.handleInvalid);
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

  private get helpId(): string {
    return `${this.generatedId}-help`;
  }

  private get errorId(): string {
    return `${this.generatedId}-error`;
  }

  private get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector('input');
  }

  private get isDisabled(): boolean {
    return this.formControl.disabled;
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

  checkValidity(): boolean {
    this.suppressInvalidEvent = true;

    try {
      this.validate();
      return this.formControl.checkValidity();
    } finally {
      this.suppressInvalidEvent = false;
    }
  }

  reportValidity(): boolean {
    this.touched = true;
    this.validate();
    this.requestUpdate();
    return this.formControl.reportValidity();
  }

  setCustomValidity(message: string): void {
    this.invalid = message.length > 0;
    this.errorMessage = message;
    this.validate();
    this.requestUpdate();
  }

  formResetCallback(): void {
    this.checked = this.defaultChecked;
    this.indeterminate = false;
    this.touched = false;
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.checked = state !== null;
    this.touched = false;
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.formControl.formDisabledCallback(disabled);
  }

  protected override firstUpdated(): void {
    this.syncFormValue();
    this.validate();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('checked') || changed.has('value') || changed.has('name')) {
      this.syncFormValue();
    }

    const needsValidation = ['checked', 'required', 'invalid', 'errorMessage'].some((property) =>
      changed.has(property as keyof LmCheckbox),
    );

    if (needsValidation) {
      const previousMessage = this.lastValidationMessage;
      this.validate();
      if (previousMessage !== this.lastValidationMessage && (this.touched || this.invalid)) {
        this.requestUpdate();
      }
    }
  }

  private readonly handleChange = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    this.checked = input.checked;
    this.indeterminate = input.indeterminate;
    this.touched = true;
    this.syncFormValue();
    this.validate();
    this.emit('lm-change', { checked: this.checked, value: this.value });
    this.requestUpdate();
  };

  private readonly handleInvalid = (): void => {
    if (this.suppressInvalidEvent) return;

    this.touched = true;
    this.validate();
    this.requestUpdate();
  };

  private readonly handleHelpSlot = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const hasContent = slot
      .assignedNodes({ flatten: true })
      .some((node) => (node.textContent ?? '').trim().length > 0);

    if (hasContent !== this.hasHelpSlot) {
      this.hasHelpSlot = hasContent;
      this.requestUpdate();
    }
  };

  private syncFormValue(): void {
    this.formControl.setFormValue(this.checked ? this.value : null);
  }

  private validate(): void {
    const input = this.input;
    const flags: ValidityStateFlags = {};

    if (this.required && !this.checked) flags.valueMissing = true;
    if (this.invalid) flags.customError = true;

    let message = '';
    if (this.invalid) {
      message = this.errorMessage || 'Invalid value';
    } else if (flags.valueMissing) {
      message = this.errorMessage || 'Please check this box.';
    }

    this.lastValidationMessage = message;
    this.formControl.setValidity(flags, message, input ?? undefined);
  }

  protected render() {
    const invalid = this.invalid || (this.touched && this.required && !this.checked);
    const errorText = invalid
      ? this.errorMessage || this.lastValidationMessage || 'Invalid value'
      : '';
    const helpVisible = this.helpText.length > 0 || this.hasHelpSlot;
    const describedBy = errorText ? this.errorId : helpVisible ? this.helpId : '';

    return html`
      <div part="field" class="field">
        <div part="control" class="control ${this.isDisabled ? 'disabled' : ''}">
          <input
            part="input"
            class="checkbox ${invalid ? 'invalid' : ''}"
            type="checkbox"
            id=${this.generatedId}
            name=${this.name}
            .value=${this.value}
            .checked=${this.checked}
            .indeterminate=${this.indeterminate}
            aria-label=${this.ariaLabel || nothing}
            aria-invalid=${invalid ? 'true' : nothing}
            aria-describedby=${describedBy || nothing}
            ?required=${this.required}
            ?disabled=${this.isDisabled}
            @change=${this.handleChange}
          />
          <label part="label" class="label" for=${this.generatedId}>
            <slot name="label">${this.label}</slot>
            ${
              this.required
                ? html`<span part="required" class="required" aria-hidden="true">*</span>`
                : nothing
            }
          </label>
        </div>

        ${
          errorText
            ? html`<div part="help-text" id=${this.errorId} class="help error">${errorText}</div>`
            : helpVisible
              ? html`<div part="help-text" id=${this.helpId} class="help">
                  <slot name="help-text" @slotchange=${this.handleHelpSlot}>${this.helpText}</slot>
                </div>`
              : html`<slot
                  name="help-text"
                  style="display: none"
                  @slotchange=${this.handleHelpSlot}
                ></slot>`
        }
        <div class="live" role="status">${errorText}</div>
      </div>
    `;
  }
}

defineElement('lm-checkbox', LmCheckbox);

declare global {
  interface HTMLElementTagNameMap {
    'lm-checkbox': LmCheckbox;
  }
}
