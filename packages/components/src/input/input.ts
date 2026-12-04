import { html, nothing, type PropertyValues } from 'lit';
import { createId, defineElement, FormControlController, LumbreElement } from '@lumbre-ui/core';
import { inputStyles } from './input.styles.js';

export type InputSize = 'sm' | 'md' | 'lg';
export type InputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';

/**
 * A single-line text field with a label, help text and native form support.
 *
 * @summary Form-associated input with validation and helper content.
 *
 * @customElement lm-input
 *
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 * @slot prefix - Optional content before the input.
 * @slot suffix - Optional content after the input.
 *
 * @part field - The label, control and help text wrapper.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part control - The visual input frame.
 * @part input - The native input.
 * @part help-text - The help or error message.
 * @part prefix - The prefix slot wrapper.
 * @part suffix - The suffix slot wrapper.
 *
 * @cssprop --lm-input-height - Control height.
 * @cssprop --lm-input-bg - Control background.
 * @cssprop --lm-input-fg - Text color.
 * @cssprop --lm-input-border - Border color.
 *
 * @fires lm-input - Emitted on every user edit. `detail.value` contains the value.
 * @fires lm-change - Emitted when the user commits a value. `detail.value` contains the value.
 */
export class LmInput extends LumbreElement {
  static formAssociated = true;

  static styles = inputStyles;

  static properties = {
    type: { type: String, reflect: true },
    size: { type: String, reflect: true },
    name: { type: String, reflect: true },
    value: { type: String },
    label: { type: String },
    helpText: { attribute: 'help-text', type: String },
    errorMessage: { attribute: 'error-message', type: String },
    placeholder: { type: String },
    autocomplete: { type: String },
    inputmode: { attribute: 'inputmode', type: String },
    pattern: { type: String },
    min: { type: String },
    max: { type: String },
    step: { type: String },
    minlength: { type: Number },
    maxlength: { type: Number },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Native input type. */
  declare type: InputType;
  /** Control size. */
  declare size: InputSize;
  /** Form field name. */
  declare name: string;
  /** Current value. */
  declare value: string;
  /** Visible label. */
  declare label: string;
  /** Help text shown below the control. */
  declare helpText: string;
  /** Error message shown when the field is invalid. */
  declare errorMessage: string;
  /** Native placeholder. */
  declare placeholder: string;
  /** Native autocomplete hint. */
  declare autocomplete: string;
  /** Native input mode hint. */
  declare inputmode: string;
  /** Native validation pattern. */
  declare pattern: string;
  /** Minimum value for numeric and date types. */
  declare min: string;
  /** Maximum value for numeric and date types. */
  declare max: string;
  /** Step for numeric types. */
  declare step: string;
  /** Minimum length. */
  declare minlength: number | undefined;
  /** Maximum length. */
  declare maxlength: number | undefined;
  /** Whether the field is required. */
  declare required: boolean;
  /** Disables interaction and form submission. */
  declare disabled: boolean;
  /** Prevents editing while keeping the value. */
  declare readonly: boolean;
  /** Forces the invalid state and message. */
  declare invalid: boolean;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private readonly formControl = new FormControlController(this);
  private readonly generatedId = createId('lm-input');
  private touched = false;
  private hasHelpSlot = false;
  private hasPrefixSlot = false;
  private hasSuffixSlot = false;
  private lastValidationMessage = '';
  private suppressInvalidEvent = false;

  constructor() {
    super();
    this.type = 'text';
    this.size = 'md';
    this.name = '';
    this.value = '';
    this.label = '';
    this.helpText = '';
    this.errorMessage = '';
    this.placeholder = '';
    this.autocomplete = '';
    this.inputmode = '';
    this.pattern = '';
    this.min = '';
    this.max = '';
    this.step = '';
    this.required = false;
    this.disabled = false;
    this.readonly = false;
    this.invalid = false;
    this.ariaLabel = '';
    this.addEventListener('invalid', this.handleInvalid);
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

  select(): void {
    this.input?.select();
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
    this.touched = false;
    this.hasHelpSlot = false;
    this.formControl.reset();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.touched = false;
    this.formControl.restore(state);
  }

  formDisabledCallback(disabled: boolean): void {
    this.formControl.formDisabledCallback(disabled);
  }

  protected override firstUpdated(): void {
    this.validate();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('value')) {
      this.formControl.sync();
    }

    const needsValidation = [
      'value',
      'type',
      'required',
      'invalid',
      'errorMessage',
      'pattern',
      'min',
      'max',
      'step',
      'minlength',
      'maxlength',
      'readonly',
    ].some((property) => changed.has(property as keyof LmInput));

    if (needsValidation) {
      const previousMessage = this.lastValidationMessage;
      this.validate();
      if (previousMessage !== this.lastValidationMessage && (this.touched || this.invalid)) {
        this.requestUpdate();
      }
    }
  }

  private readonly handleInput = (event: InputEvent): void => {
    this.value = (event.target as HTMLInputElement).value;
    this.formControl.sync();
    this.validate();
    this.emit('lm-input', { value: this.value });
  };

  private readonly handleChange = (event: Event): void => {
    this.value = (event.target as HTMLInputElement).value;
    this.touched = true;
    this.formControl.sync();
    this.validate();
    this.emit('lm-change', { value: this.value });
    this.requestUpdate();
  };

  private readonly handleBlur = (): void => {
    this.touched = true;
    this.validate();
    this.requestUpdate();
  };

  private readonly handleInvalid = (): void => {
    if (this.suppressInvalidEvent) return;

    this.touched = true;
    this.validate();
    this.requestUpdate();
  };

  private readonly handleHelpSlot = (event: Event): void => {
    this.updateSlotPresence('hasHelpSlot', event, true);
  };

  private readonly handlePrefixSlot = (event: Event): void => {
    this.updateSlotPresence('hasPrefixSlot', event, false);
  };

  private readonly handleSuffixSlot = (event: Event): void => {
    this.updateSlotPresence('hasSuffixSlot', event, false);
  };

  private updateSlotPresence(
    key: 'hasHelpSlot' | 'hasPrefixSlot' | 'hasSuffixSlot',
    event: Event,
    requireText: boolean,
  ): void {
    const slot = event.target as HTMLSlotElement;
    const nodes = slot.assignedNodes({ flatten: true });
    const hasContent = requireText
      ? nodes.some((node) => (node.textContent ?? '').trim().length > 0)
      : nodes.some(
          (node) =>
            node.nodeType === Node.ELEMENT_NODE || (node.textContent ?? '').trim().length > 0,
        );

    if (hasContent !== this[key]) {
      this[key] = hasContent;
      this.requestUpdate();
    }
  }

  /**
   * Copies host properties into the native input before reading its validity.
   * `checkValidity()` may be called before Lit has flushed the pending update.
   */
  private syncNativeInput(input: HTMLInputElement): void {
    if (input.value !== this.value) input.value = this.value;
    if (input.type !== this.type) input.type = this.type;
    if (input.required !== this.required) input.required = this.required;
    if (input.readOnly !== this.readonly) input.readOnly = this.readonly;
    if (input.disabled !== this.isDisabled) input.disabled = this.isDisabled;
    if (input.placeholder !== this.placeholder) input.placeholder = this.placeholder;
    const autocomplete = this.autocomplete || null;
    if (input.getAttribute('autocomplete') !== autocomplete) {
      if (autocomplete) {
        input.setAttribute('autocomplete', autocomplete);
      } else {
        input.removeAttribute('autocomplete');
      }
    }
    if (input.inputMode !== this.inputmode) input.inputMode = this.inputmode;
    if (this.pattern) {
      if (input.getAttribute('pattern') !== this.pattern) {
        input.setAttribute('pattern', this.pattern);
      }
    } else if (input.hasAttribute('pattern')) {
      input.removeAttribute('pattern');
    }
    if (input.min !== this.min) input.min = this.min;
    if (input.max !== this.max) input.max = this.max;
    if (input.step !== this.step) input.step = this.step;

    const minlength = this.minlength ?? -1;
    if (input.minLength !== minlength) input.minLength = minlength;

    const maxlength = this.maxlength ?? -1;
    if (input.maxLength !== maxlength) input.maxLength = maxlength;
  }

  private validate(): void {
    const input = this.input;

    if (!input) {
      this.formControl.validate();
      return;
    }

    this.syncNativeInput(input);
    const validity = input.validity;
    const flags: ValidityStateFlags = {};

    if (validity.valueMissing) flags.valueMissing = true;
    if (validity.typeMismatch) flags.typeMismatch = true;
    if (validity.patternMismatch) flags.patternMismatch = true;
    if (validity.tooShort) flags.tooShort = true;
    if (validity.tooLong) flags.tooLong = true;
    if (validity.rangeUnderflow) flags.rangeUnderflow = true;
    if (validity.rangeOverflow) flags.rangeOverflow = true;
    if (validity.stepMismatch) flags.stepMismatch = true;
    if (validity.badInput) flags.badInput = true;
    if (this.invalid) flags.customError = true;

    const message = this.invalid
      ? this.errorMessage || 'Invalid value'
      : validity.valid
        ? ''
        : this.errorMessage || input.validationMessage;

    this.lastValidationMessage = message;
    this.formControl.setValidity(flags, message, input);
  }

  protected render() {
    const inputInvalid = this.input?.validity.valid === false;
    const invalid = this.invalid || (this.touched && inputInvalid);
    const errorText = invalid
      ? this.errorMessage ||
        this.lastValidationMessage ||
        (this.invalid ? 'Invalid value' : '') ||
        this.input?.validationMessage ||
        ''
      : '';
    const helpVisible = this.helpText.length > 0 || this.hasHelpSlot;
    const describedBy = errorText ? this.errorId : helpVisible ? this.helpId : '';

    return html`
      <div part="field" class="field">
        <label part="label" class="label" for=${this.generatedId}>
          <slot name="label">${this.label}</slot>
          ${
            this.required
              ? html`<span part="required" class="required" aria-hidden="true">*</span>`
              : nothing
          }
        </label>

        <div
          part="control"
          class="control ${invalid ? 'invalid' : ''} ${this.isDisabled ? 'disabled' : ''}"
        >
          ${
            this.hasPrefixSlot
              ? html`<span part="prefix" class="prefix"
                  ><slot name="prefix" @slotchange=${this.handlePrefixSlot}></slot
                ></span>`
              : html`<slot
                  name="prefix"
                  style="display: none"
                  @slotchange=${this.handlePrefixSlot}
                ></slot>`
          }
          <input
            part="input"
            class="input"
            id=${this.generatedId}
            type=${this.type}
            .value=${this.value}
            name=${this.name}
            placeholder=${this.placeholder || nothing}
            autocomplete=${this.autocomplete || nothing}
            inputmode=${this.inputmode || nothing}
            pattern=${this.pattern || nothing}
            min=${this.min || nothing}
            max=${this.max || nothing}
            step=${this.step || nothing}
            minlength=${this.minlength ?? nothing}
            maxlength=${this.maxlength ?? nothing}
            aria-label=${this.ariaLabel || nothing}
            aria-invalid=${invalid ? 'true' : nothing}
            aria-describedby=${describedBy || nothing}
            ?required=${this.required}
            ?disabled=${this.isDisabled}
            ?readonly=${this.readonly}
            @input=${this.handleInput}
            @change=${this.handleChange}
            @blur=${this.handleBlur}
          />
          ${
            this.hasSuffixSlot
              ? html`<span part="suffix" class="suffix"
                  ><slot name="suffix" @slotchange=${this.handleSuffixSlot}></slot
                ></span>`
              : html`<slot
                  name="suffix"
                  style="display: none"
                  @slotchange=${this.handleSuffixSlot}
                ></slot>`
          }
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

defineElement('lm-input', LmInput);

declare global {
  interface HTMLElementTagNameMap {
    'lm-input': LmInput;
  }
}
