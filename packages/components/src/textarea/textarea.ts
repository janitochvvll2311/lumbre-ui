import { html, nothing, type PropertyValues } from 'lit';
import {
  defineElement,
  formFieldStyles,
  LumbreFormControl,
  type FormControlControllerOptions,
} from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { textareaStyles } from './textarea.styles.js';

export type TextareaSize = 'sm' | 'md' | 'lg';
export type TextareaResize = 'none' | 'vertical' | 'horizontal' | 'both';

/**
 * A multi-line text field with a label, help text and native form support.
 *
 * @summary Form-associated textarea with validation and helper content.
 *
 * @customElement lm-textarea
 *
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The label, control and help text wrapper.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part control - The visual textarea frame.
 * @part textarea - The native textarea.
 * @part help-text - The help or error message.
 *
 * @cssprop --lm-textarea-min-height - Minimum control height.
 * @cssprop --lm-textarea-bg - Control background.
 * @cssprop --lm-textarea-fg - Text color.
 * @cssprop --lm-textarea-border - Border color.
 *
 * @fires lm-input - Emitted on every user edit. `detail.value` contains the value.
 * @fires lm-change - Emitted when the user commits a value. `detail.value` contains the value.
 */
export class LmTextarea extends LumbreFormControl {
  static styles = [formFieldStyles, textareaStyles];

  static properties = {
    ...LumbreFormControl.properties,
    size: { type: String, reflect: true },
    resize: { type: String, reflect: true },
    placeholder: { type: String },
    autocomplete: { type: String },
    rows: { type: Number },
    minlength: { type: Number },
    maxlength: { type: Number },
    readonly: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: TextareaSize;
  /** Resize behavior. */
  declare resize: TextareaResize;
  /** Native placeholder. */
  declare placeholder: string;
  /** Native autocomplete hint. */
  declare autocomplete: string;
  /** Visible rows. */
  declare rows: number;
  /** Minimum length. */
  declare minlength: number | undefined;
  /** Maximum length. */
  declare maxlength: number | undefined;
  /** Prevents editing while keeping the value. */
  declare readonly: boolean;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private readonly formControlOptions: FormControlControllerOptions;
  private initialised = false;
  private lastValidationMessage = '';

  constructor() {
    const options: FormControlControllerOptions = {};
    super(options);

    this.formControlOptions = options;
    this.size = 'md';
    this.resize = 'vertical';
    this.value = this.getAttribute('value') ?? '';
    this.placeholder = '';
    this.autocomplete = '';
    this.rows = 3;
    this.readonly = false;
    this.ariaLabel = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();

    if (this.initialised) return;
    this.initialised = true;

    const initial = this.getInitialValue();
    this.formControlOptions.defaultValue = initial;

    if (!this.value && initial) {
      this.value = initial;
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

  /** Slot content must not become the field value. */
  private getInitialValue(): string {
    const attribute = this.getAttribute('value');
    if (attribute !== null) return attribute;

    const text = Array.from(this.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent ?? '')
      .join('');

    return text.trim() ? text.trim() : '';
  }

  private get textarea(): HTMLTextAreaElement | null {
    return this.renderRoot?.querySelector('textarea');
  }

  override focus(options?: FocusOptions): void {
    this.textarea?.focus(options);
  }

  override blur(): void {
    this.textarea?.blur();
  }

  select(): void {
    this.textarea?.select();
  }

  setCustomValidity(message: string): void {
    this.invalid = message.length > 0;
    this.errorMessage = message;
    this.validate();
    this.requestUpdate();
  }

  protected override get isFieldInvalid(): boolean {
    return this.textarea?.validity.valid === false || super.isFieldInvalid;
  }

  protected override updated(changed: PropertyValues<this>): void {
    const textarea = this.textarea;
    if (textarea) this.syncNativeTextarea(textarea);

    const previousMessage = this.lastValidationMessage;
    super.updated(changed);

    const needsValidation = ['minlength', 'maxlength', 'readonly'].some((property) =>
      changed.has(property as keyof LmTextarea),
    );

    if (needsValidation) this.validate();

    if (previousMessage !== this.lastValidationMessage && (this.field.touched || this.invalid)) {
      this.requestUpdate();
    }
  }

  private readonly handleInput = (event: InputEvent): void => {
    this.value = (event.target as HTMLTextAreaElement).value;
    this.syncFormValue();
    this.validate();
    this.emit('lm-input', { value: this.value });
  };

  private readonly handleChange = (event: Event): void => {
    this.value = (event.target as HTMLTextAreaElement).value;
    this.markTouched();
    this.syncFormValue();
    this.validate();
    this.emit('lm-change', { value: this.value });
  };

  private readonly handleBlur = (): void => {
    this.markTouched();
    this.validate();
  };

  /**
   * Copies host properties into the native textarea before reading its validity.
   * `checkValidity()` may be called before Lit has flushed the pending update.
   */
  private syncNativeTextarea(textarea: HTMLTextAreaElement): void {
    if (textarea.value !== this.value) textarea.value = this.value;
    if (textarea.required !== this.required) textarea.required = this.required;
    if (textarea.readOnly !== this.readonly) textarea.readOnly = this.readonly;
    if (textarea.disabled !== this.isDisabled) textarea.disabled = this.isDisabled;
    if (textarea.placeholder !== this.placeholder) textarea.placeholder = this.placeholder;
    if (textarea.rows !== this.rows) textarea.rows = this.rows;

    const autocomplete = this.autocomplete || null;
    if (textarea.getAttribute('autocomplete') !== autocomplete) {
      if (autocomplete) {
        textarea.setAttribute('autocomplete', autocomplete);
      } else {
        textarea.removeAttribute('autocomplete');
      }
    }

    const minlength = this.minlength ?? -1;
    if (textarea.minLength !== minlength) textarea.minLength = minlength;

    const maxlength = this.maxlength ?? -1;
    if (textarea.maxLength !== maxlength) textarea.maxLength = maxlength;
  }

  protected override validate(): void {
    const textarea = this.textarea;

    if (!textarea) {
      super.validate();
      return;
    }

    this.syncNativeTextarea(textarea);
    const validity = textarea.validity;
    const flags: ValidityStateFlags = {};

    if (validity.valueMissing) flags.valueMissing = true;
    if (validity.tooShort) flags.tooShort = true;
    if (validity.tooLong) flags.tooLong = true;
    if (this.invalid) flags.customError = true;

    const nativeMessage = validity.valueMissing
      ? msg('Please fill out this field.', { id: 'form.valueMissing' })
      : textarea.validationMessage;
    const message = this.invalid
      ? this.errorMessage || msg('Invalid value', { id: 'textarea.invalid' })
      : validity.valid
        ? ''
        : this.errorMessage || nativeMessage;

    this.lastValidationMessage = message;
    this.formControl.setValidity(flags, message, textarea);
  }

  protected override renderControl() {
    const textarea = html`<textarea
      part="textarea"
      class="textarea"
      id=${this.field.id}
      .value=${this.value}
      name=${this.name}
      placeholder=${this.placeholder || nothing}
      autocomplete=${this.autocomplete || nothing}
      rows=${this.rows}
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
    ></textarea>`;

    const control = html`<div
      part="control"
      class="control ${this.field.invalid ? 'invalid' : ''} ${this.isDisabled ? 'disabled' : ''}"
    >
      ${textarea}
    </div>`;

    return control;
  }
}

defineElement('lm-textarea', LmTextarea);

declare global {
  interface HTMLElementTagNameMap {
    'lm-textarea': LmTextarea;
  }
}
