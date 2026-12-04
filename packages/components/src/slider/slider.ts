import { html, nothing, type PropertyValues } from 'lit';
import { createId, defineElement, FormControlController, LumbreElement } from '@lumbre-ui/core';
import { sliderStyles } from './slider.styles.js';

export type SliderSize = 'sm' | 'md' | 'lg';

/**
 * A range slider with a label, optional value display and native form support.
 *
 * @summary Form-associated range slider with keyboard and step support.
 *
 * @customElement lm-slider
 *
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The label, slider and help wrapper.
 * @part label - The visible label.
 * @part value - The displayed value.
 * @part slider - The native range input.
 * @part help-text - The help or error message.
 *
 * @cssprop --lm-slider-accent - Filled track and thumb color.
 * @cssprop --lm-slider-track - Empty track color.
 * @cssprop --lm-slider-thumb - Thumb border color.
 *
 * @fires lm-input - Emitted on every value change. `detail` contains `value` and `valueAsNumber`.
 * @fires lm-change - Emitted when the user commits a value. `detail` contains `value` and `valueAsNumber`.
 */
export class LmSlider extends LumbreElement {
  static formAssociated = true;

  static styles = sliderStyles;

  static properties = {
    size: { type: String, reflect: true },
    name: { type: String, reflect: true },
    value: { type: String },
    min: { type: String },
    max: { type: String },
    step: { type: String },
    label: { type: String },
    helpText: { attribute: 'help-text', type: String },
    errorMessage: { attribute: 'error-message', type: String },
    showValue: { attribute: 'show-value', type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: SliderSize;
  /** Form field name. */
  declare name: string;
  /** Current value. */
  declare value: string;
  /** Minimum value. */
  declare min: string;
  /** Maximum value. */
  declare max: string;
  /** Step increment. */
  declare step: string;
  /** Visible label. */
  declare label: string;
  /** Help text below the slider. */
  declare helpText: string;
  /** Error message shown when invalid. */
  declare errorMessage: string;
  /** Shows the numeric value next to the label. */
  declare showValue: boolean;
  /** Disables interaction and form submission. */
  declare disabled: boolean;
  /** Forces the invalid state and message. */
  declare invalid: boolean;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;
  /** Required by the form-controller contract; sliders are not required. */
  declare required: boolean;

  private defaultValue = '50';
  private initialised = false;
  private readonly formControl = new FormControlController(this);
  private readonly generatedId = createId('lm-slider');
  private touched = false;
  private hasHelpSlot = false;
  private lastValidationMessage = '';
  private suppressInvalidEvent = false;

  constructor() {
    super();
    this.size = 'md';
    this.name = '';
    this.value = '50';
    this.min = '0';
    this.max = '100';
    this.step = '1';
    this.label = '';
    this.helpText = '';
    this.errorMessage = '';
    this.showValue = true;
    this.disabled = false;
    this.invalid = false;
    this.ariaLabel = '';
    this.required = false;
    this.addEventListener('invalid', this.handleInvalid);
  }

  override connectedCallback(): void {
    super.connectedCallback();

    if (!this.initialised) {
      this.initialised = true;
      this.normalizeValue();
      this.defaultValue = this.value;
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

  /** Current value as a number. */
  get valueAsNumber(): number {
    return Number(this.value);
  }

  set valueAsNumber(value: number) {
    this.value = String(value);
  }

  private get slider(): HTMLInputElement | null {
    return this.renderRoot.querySelector('input');
  }

  private get isDisabled(): boolean {
    return this.formControl.disabled;
  }

  private get progress(): number {
    const min = this.numeric(this.min, 0);
    const max = this.numeric(this.max, 100);
    const value = Number(this.value);

    if (max <= min || !Number.isFinite(value)) return 0;

    return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  }

  private get helpId(): string {
    return `${this.generatedId}-help`;
  }

  private get errorId(): string {
    return `${this.generatedId}-error`;
  }

  override focus(options?: FocusOptions): void {
    this.slider?.focus(options);
  }

  override blur(): void {
    this.slider?.blur();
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
    this.value = this.defaultValue;
    this.touched = false;
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.value = typeof state === 'string' ? state : this.min;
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

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value') || changed.has('min') || changed.has('max') || changed.has('step')) {
      this.normalizeValue();
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (
      changed.has('value') ||
      changed.has('name') ||
      changed.has('disabled') ||
      changed.has('min') ||
      changed.has('max') ||
      changed.has('step')
    ) {
      this.syncFormValue();
    }

    const needsValidation = ['value', 'invalid', 'errorMessage'].some((property) =>
      changed.has(property as keyof LmSlider),
    );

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
    this.syncFormValue();
    this.validate();
    this.emit('lm-input', { value: this.value, valueAsNumber: this.valueAsNumber });
  };

  private readonly handleChange = (event: Event): void => {
    this.value = (event.target as HTMLInputElement).value;
    this.touched = true;
    this.syncFormValue();
    this.validate();
    this.emit('lm-change', { value: this.value, valueAsNumber: this.valueAsNumber });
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

  private normalizeValue(): void {
    const min = this.numeric(this.min, 0);
    const max = this.numeric(this.max, 100);
    const parsed = this.numeric(this.value, 50);
    const rawStep = this.step as string | null | undefined;
    const stepAny = rawStep === 'any';
    const parsedStep = Number(rawStep);
    const step = !stepAny && Number.isFinite(parsedStep) && parsedStep > 0 ? parsedStep : 1;

    if (max < min) return;

    let value = Number.isFinite(parsed) ? parsed : min;
    value = Math.min(max, Math.max(min, value));

    if (!stepAny) {
      value = min + Math.round((value - min) / step) * step;
      const decimals = Math.max(this.decimals(min), this.decimals(max), this.decimals(step));
      value = Number(value.toFixed(Math.min(10, decimals)));
    }

    const normalized = String(value);
    if (normalized !== this.value) this.value = normalized;
  }

  private decimals(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return String(value).split('.')[1]?.length ?? 0;
  }

  private numeric(value: string | null | undefined, fallback: number): number {
    if (value === null || value === undefined || value.trim() === '') return fallback;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  private syncFormValue(): void {
    this.formControl.sync();
  }

  private validate(): void {
    const flags: ValidityStateFlags = {};

    if (this.invalid) flags.customError = true;

    const message = this.invalid ? this.errorMessage || 'Invalid value' : '';
    this.lastValidationMessage = message;
    this.formControl.setValidity(flags, message, this.slider ?? undefined);
  }

  protected render() {
    const invalid = this.invalid;
    const errorText = invalid
      ? this.errorMessage || this.lastValidationMessage || 'Invalid value'
      : '';
    const helpVisible = this.helpText.length > 0 || this.hasHelpSlot;
    const describedBy = errorText ? this.errorId : helpVisible ? this.helpId : '';

    return html`
      <div part="field" class="field">
        <div class="header">
          <label part="label" class="label" for=${this.generatedId}>
            <slot name="label">${this.label}</slot>
          </label>
          ${
            this.showValue
              ? html`<span part="value" class="value" aria-hidden="true">${this.value}</span>`
              : nothing
          }
        </div>

        <input
          part="slider"
          class="slider ${invalid ? 'invalid' : ''}"
          id=${this.generatedId}
          type="range"
          name=${this.name}
          min=${this.min || nothing}
          max=${this.max || nothing}
          step=${this.step || nothing}
          .value=${this.value}
          style="--lm-slider-progress: ${this.progress}%"
          aria-label=${this.ariaLabel || nothing}
          aria-invalid=${invalid ? 'true' : nothing}
          aria-describedby=${describedBy || nothing}
          ?disabled=${this.isDisabled}
          @input=${this.handleInput}
          @change=${this.handleChange}
        />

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

defineElement('lm-slider', LmSlider);

declare global {
  interface HTMLElementTagNameMap {
    'lm-slider': LmSlider;
  }
}
