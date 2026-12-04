import { html, nothing, type PropertyValues } from 'lit';
import {
  createId,
  defineElement,
  FormControlController,
  type FormControlControllerOptions,
  LumbreElement,
} from '@lumbre-ui/core';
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
export class LmTextarea extends LumbreElement {
  static formAssociated = true;

  static styles = textareaStyles;

  static properties = {
    size: { type: String, reflect: true },
    resize: { type: String, reflect: true },
    name: { type: String, reflect: true },
    value: { type: String },
    label: { type: String },
    helpText: { attribute: 'help-text', type: String },
    errorMessage: { attribute: 'error-message', type: String },
    placeholder: { type: String },
    autocomplete: { type: String },
    rows: { type: Number },
    minlength: { type: Number },
    maxlength: { type: Number },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: TextareaSize;
  /** Resize behavior. */
  declare resize: TextareaResize;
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
  /** Visible rows. */
  declare rows: number;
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

  private readonly formControlOptions: FormControlControllerOptions = {};
  private readonly formControl = new FormControlController(this, this.formControlOptions);
  private readonly generatedId = createId('lm-textarea');
  private initialised = false;
  private touched = false;
  private hasHelpSlot = false;
  private lastValidationMessage = '';
  private suppressInvalidEvent = false;

  constructor() {
    super();
    this.size = 'md';
    this.resize = 'vertical';
    this.name = '';
    this.value = this.getAttribute('value') ?? '';
    this.label = '';
    this.helpText = '';
    this.errorMessage = '';
    this.placeholder = '';
    this.autocomplete = '';
    this.rows = 3;
    this.required = false;
    this.disabled = false;
    this.readonly = false;
    this.invalid = false;
    this.ariaLabel = '';
    this.addEventListener('invalid', this.handleInvalid);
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

    this.formControl.sync();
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
    return this.renderRoot.querySelector('textarea');
  }

  private get isDisabled(): boolean {
    return this.formControl.disabled;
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
      'required',
      'invalid',
      'errorMessage',
      'minlength',
      'maxlength',
      'readonly',
    ].some((property) => changed.has(property as keyof LmTextarea));

    if (needsValidation) {
      const previousMessage = this.lastValidationMessage;
      this.validate();
      if (previousMessage !== this.lastValidationMessage && (this.touched || this.invalid)) {
        this.requestUpdate();
      }
    }
  }

  private readonly handleInput = (event: InputEvent): void => {
    this.value = (event.target as HTMLTextAreaElement).value;
    this.formControl.sync();
    this.validate();
    this.emit('lm-input', { value: this.value });
  };

  private readonly handleChange = (event: Event): void => {
    this.value = (event.target as HTMLTextAreaElement).value;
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
    const slot = event.target as HTMLSlotElement;
    const hasContent = slot
      .assignedNodes({ flatten: true })
      .some((node) => (node.textContent ?? '').trim().length > 0);

    if (hasContent !== this.hasHelpSlot) {
      this.hasHelpSlot = hasContent;
      this.requestUpdate();
    }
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

  private validate(): void {
    const textarea = this.textarea;

    if (!textarea) {
      this.formControl.validate();
      return;
    }

    this.syncNativeTextarea(textarea);
    const validity = textarea.validity;
    const flags: ValidityStateFlags = {};

    if (validity.valueMissing) flags.valueMissing = true;
    if (validity.tooShort) flags.tooShort = true;
    if (validity.tooLong) flags.tooLong = true;
    if (this.invalid) flags.customError = true;

    const message = this.invalid
      ? this.errorMessage || 'Invalid value'
      : validity.valid
        ? ''
        : this.errorMessage || textarea.validationMessage;

    this.lastValidationMessage = message;
    this.formControl.setValidity(flags, message, textarea);
  }

  protected render() {
    const inputInvalid = this.textarea?.validity.valid === false;
    const invalid = this.invalid || (this.touched && inputInvalid);
    const errorText = invalid
      ? this.errorMessage ||
        this.lastValidationMessage ||
        (this.invalid ? 'Invalid value' : '') ||
        this.textarea?.validationMessage ||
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
          <textarea
            part="textarea"
            class="textarea"
            id=${this.generatedId}
            .value=${this.value}
            name=${this.name}
            .rows=${this.rows}
            placeholder=${this.placeholder || nothing}
            autocomplete=${this.autocomplete || nothing}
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
          ></textarea>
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

defineElement('lm-textarea', LmTextarea);

declare global {
  interface HTMLElementTagNameMap {
    'lm-textarea': LmTextarea;
  }
}
