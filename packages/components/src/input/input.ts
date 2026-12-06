import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, formFieldStyles, LumbreFormControl } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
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
export class LmInput extends LumbreFormControl {
  static styles = [formFieldStyles, inputStyles];

  static properties = {
    ...LumbreFormControl.properties,
    type: { type: String, reflect: true },
    size: { type: String, reflect: true },
    placeholder: { type: String },
    autocomplete: { type: String },
    inputmode: { attribute: 'inputmode', type: String },
    pattern: { type: String },
    min: { type: String },
    max: { type: String },
    step: { type: String },
    minlength: { type: Number },
    maxlength: { type: Number },
    readonly: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Native input type. */
  declare type: InputType;
  /** Control size. */
  declare size: InputSize;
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
  /** Prevents editing while keeping the value. */
  declare readonly: boolean;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private hasPrefixSlot = false;
  private hasSuffixSlot = false;
  private lastValidationMessage = '';

  constructor() {
    super();
    this.type = 'text';
    this.size = 'md';
    this.placeholder = '';
    this.autocomplete = '';
    this.inputmode = '';
    this.pattern = '';
    this.min = '';
    this.max = '';
    this.step = '';
    this.readonly = false;
    this.ariaLabel = '';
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

  select(): void {
    this.input?.select();
  }

  setCustomValidity(message: string): void {
    this.invalid = message.length > 0;
    this.errorMessage = message;
    this.validate();
    this.requestUpdate();
  }

  protected override get isFieldInvalid(): boolean {
    return this.input?.validity.valid === false || super.isFieldInvalid;
  }

  protected override updated(changed: PropertyValues<this>): void {
    const input = this.input;
    if (input) this.syncNativeInput(input);

    const previousMessage = this.lastValidationMessage;
    super.updated(changed);

    const needsValidation = [
      'type',
      'pattern',
      'min',
      'max',
      'step',
      'minlength',
      'maxlength',
      'readonly',
    ].some((property) => changed.has(property as keyof LmInput));

    if (needsValidation) this.validate();

    if (previousMessage !== this.lastValidationMessage && (this.field.touched || this.invalid)) {
      this.requestUpdate();
    }
  }

  private readonly handleInput = (event: InputEvent): void => {
    this.value = (event.target as HTMLInputElement).value;
    this.syncFormValue();
    this.validate();
    this.emit('lm-input', { value: this.value });
  };

  private readonly handleChange = (event: Event): void => {
    this.value = (event.target as HTMLInputElement).value;
    this.markTouched();
    this.syncFormValue();
    this.validate();
    this.emit('lm-change', { value: this.value });
  };

  private readonly handleBlur = (): void => {
    this.markTouched();
    this.validate();
  };

  private readonly handlePrefixSlot = (event: Event): void => {
    this.updateSlotPresence('hasPrefixSlot', event);
  };

  private readonly handleSuffixSlot = (event: Event): void => {
    this.updateSlotPresence('hasSuffixSlot', event);
  };

  private updateSlotPresence(key: 'hasPrefixSlot' | 'hasSuffixSlot', event: Event): void {
    const slot = event.target as HTMLSlotElement;
    const hasContent = slot
      .assignedNodes({ flatten: true })
      .some(
        (node) => node.nodeType === Node.ELEMENT_NODE || (node.textContent ?? '').trim().length > 0,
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

  protected override validate(): void {
    const input = this.input;

    if (!input) {
      super.validate();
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

    const nativeMessage = validity.valueMissing
      ? msg('Please fill out this field.', { id: 'form.valueMissing' })
      : input.validationMessage;
    const message = this.invalid
      ? this.errorMessage || msg('Invalid value', { id: 'input.invalid' })
      : validity.valid
        ? ''
        : this.errorMessage || nativeMessage;

    this.lastValidationMessage = message;
    this.formControl.setValidity(flags, message, input);
  }

  protected override renderControl() {
    const input = html`<input
      part="input"
      class="input"
      id=${this.field.id}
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
      aria-invalid=${this.field.invalid ? 'true' : nothing}
      aria-describedby=${this.field.describedBy || nothing}
      ?required=${this.required}
      ?disabled=${this.isDisabled}
      ?readonly=${this.readonly}
      @input=${this.handleInput}
      @change=${this.handleChange}
      @blur=${this.handleBlur}
    />`;

    const control = html`<div
      part="control"
      class="control ${this.field.invalid ? 'invalid' : ''} ${this.isDisabled ? 'disabled' : ''}"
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
      ${input}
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
    </div>`;

    return control;
  }
}

defineElement('lm-input', LmInput);

declare global {
  interface HTMLElementTagNameMap {
    'lm-input': LmInput;
  }
}
