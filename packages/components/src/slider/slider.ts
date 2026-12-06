import { html, nothing, type PropertyValues } from 'lit';
import {
  defineElement,
  formFieldStyles,
  LumbreFormControl,
  type FormControlControllerOptions,
} from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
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
export class LmSlider extends LumbreFormControl {
  static styles = [formFieldStyles, sliderStyles];

  static properties = {
    ...LumbreFormControl.properties,
    size: { type: String, reflect: true },
    min: { type: String },
    max: { type: String },
    step: { type: String },
    showValue: { attribute: 'show-value', type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: SliderSize;
  /** Minimum value. */
  declare min: string;
  /** Maximum value. */
  declare max: string;
  /** Step increment. */
  declare step: string;
  /** Shows the numeric value next to the label. */
  declare showValue: boolean;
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
    this.value = '50';
    this.min = '0';
    this.max = '100';
    this.step = '1';
    this.showValue = true;
    this.ariaLabel = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();

    if (!this.initialised) {
      this.initialised = true;
      this.normalizeValue();
      this.formControlOptions.defaultValue = this.value;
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
    return this.renderRoot?.querySelector('input');
  }

  private get progress(): number {
    const min = this.numeric(this.min, 0);
    const max = this.numeric(this.max, 100);
    const value = Number(this.value);

    if (max <= min || !Number.isFinite(value)) return 0;

    return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  }

  override focus(options?: FocusOptions): void {
    this.slider?.focus(options);
  }

  override blur(): void {
    this.slider?.blur();
  }

  setCustomValidity(message: string): void {
    this.invalid = message.length > 0;
    this.errorMessage = message;
    this.validate();
    this.requestUpdate();
  }

  protected override firstUpdated(): void {
    super.firstUpdated();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value') || changed.has('min') || changed.has('max') || changed.has('step')) {
      this.normalizeValue();
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    const previousMessage = this.lastValidationMessage;
    super.updated(changed);

    if (changed.has('min') || changed.has('max') || changed.has('step')) {
      this.syncFormValue();
    }

    if (previousMessage !== this.lastValidationMessage && (this.field.touched || this.invalid)) {
      this.requestUpdate();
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
    this.markTouched();
    this.syncFormValue();
    this.validate();
    this.emit('lm-change', { value: this.value, valueAsNumber: this.valueAsNumber });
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

  override syncFormValue(): void {
    this.formControl.sync();
  }

  protected override validate(): void {
    const flags: ValidityStateFlags = {};

    if (this.invalid) flags.customError = true;

    const message = this.invalid
      ? this.errorMessage || msg('Invalid value', { id: 'slider.invalid' })
      : '';
    this.lastValidationMessage = message;
    this.formControl.setValidity(flags, message, this.slider ?? undefined);
  }

  protected override renderControl() {
    return nothing;
  }

  protected override render() {
    const invalid = this.field.invalid;
    const errorText = this.field.errorText;
    const helpVisible = this.field.helpVisible;
    const describedBy = this.field.describedBy;

    return html`
      <div part="field" class="field">
        <div class="header">
          <label part="label" class="label" for=${this.field.id}>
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
          id=${this.field.id}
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
            ? html`<div part="help-text" id=${this.field.errorId} class="help error">
                ${errorText}
              </div>`
            : helpVisible
              ? html`<div part="help-text" id=${this.field.helpId} class="help">
                  <slot name="help-text" @slotchange=${this.field.handleHelpSlot}>
                    ${this.helpText}
                  </slot>
                </div>`
              : html`<slot
                  name="help-text"
                  style="display: none"
                  @slotchange=${this.field.handleHelpSlot}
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
