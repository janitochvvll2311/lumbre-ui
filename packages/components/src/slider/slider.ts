import { html, nothing, type PropertyValues } from 'lit';
import {
  defineElement,
  formFieldStyles,
  LumbreFormControl,
  resolveStickyPoint,
  type FormControlControllerOptions,
  type StickyPointInput,
} from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { sliderStyles } from './slider.styles.js';

export type SliderSize = 'sm' | 'md' | 'lg';

function parseStickyPoints(value: string | null): StickyPointInput[] {
  if (!value) return [];
  const points: StickyPointInput[] = [];
  for (const token of value.split(/[\s,]+/)) {
    if (!token) continue;
    const [rawValue, rawThreshold] = token.split(':');
    const pointValue = Number(rawValue);
    if (!Number.isFinite(pointValue)) continue;
    if (rawThreshold === undefined || rawThreshold === '') {
      points.push(pointValue);
      continue;
    }
    const threshold = Number(rawThreshold);
    if (!Number.isFinite(threshold)) {
      points.push(pointValue);
      continue;
    }
    points.push({ value: pointValue, threshold: Math.max(0, threshold) });
  }
  return points;
}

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
    levels: { type: Number },
    stickyPoints: {
      attribute: 'sticky-points',
      converter: { fromAttribute: parseStickyPoints },
    },
    stickyThreshold: { attribute: 'sticky-threshold', type: Number },
    showValue: { attribute: 'show-value', type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: SliderSize;
  /** Minimum value. */
  declare min: string;
  /** Maximum value. */
  declare max: string;
  /** Step increment, or `any`. Ignored when `levels` is set. */
  declare step: string;
  /** Number of equal intervals between `min` and `max`. `0` disables it. */
  declare levels: number;
  /** Sticky values, as numbers or `{ value, threshold }` objects. */
  declare stickyPoints: StickyPointInput[];
  /** Default sticky capture distance, in value units. */
  declare stickyThreshold: number;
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
    this.levels = 0;
    this.stickyPoints = [];
    this.stickyThreshold = 0;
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
    if (
      changed.has('value') ||
      changed.has('min') ||
      changed.has('max') ||
      changed.has('step') ||
      changed.has('levels') ||
      changed.has('stickyPoints') ||
      changed.has('stickyThreshold')
    ) {
      this.normalizeValue();
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    const previousMessage = this.lastValidationMessage;
    super.updated(changed);

    if (
      changed.has('min') ||
      changed.has('max') ||
      changed.has('step') ||
      changed.has('levels') ||
      changed.has('stickyPoints') ||
      changed.has('stickyThreshold')
    ) {
      this.syncFormValue();
    }

    if (previousMessage !== this.lastValidationMessage && (this.field.touched || this.invalid)) {
      this.requestUpdate();
    }
  }

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (!this.stickyPoints?.length) return;

    const min = this.numeric(this.min, 0);
    const max = this.numeric(this.max, 100);
    const rtl = getComputedStyle(this).direction === 'rtl';
    const multipliers: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowUp: 1,
      ArrowDown: -1,
      PageUp: 10,
      PageDown: -10,
    };

    let value: number;
    if (event.key === 'Home') value = min;
    else if (event.key === 'End') value = max;
    else {
      const multiplier = multipliers[event.key];
      if (multiplier === undefined) return;
      value = this.valueAsNumber + multiplier * (this.effectiveStep() ?? 1);
    }

    event.preventDefault();
    const resolved = resolveStickyPoint(value, {
      points: this.stickyPoints,
      threshold: this.stickyThreshold ?? 0,
      min,
      max,
      step: this.effectiveStep() ?? undefined,
    });
    const input = this.slider;
    if (!input) return;
    input.value = String(resolved.value);
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  };

  private readonly handleInput = (event: InputEvent): void => {
    const input = event.target as HTMLInputElement;
    this.value = input.value;
    this.normalizeValue();
    if (input.value !== this.value) input.value = this.value;
    this.syncFormValue();
    this.validate();
    this.emit('lm-input', { value: this.value, valueAsNumber: this.valueAsNumber });
  };

  private readonly handleChange = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    this.value = input.value;
    this.normalizeValue();
    if (input.value !== this.value) input.value = this.value;
    this.markTouched();
    this.syncFormValue();
    this.validate();
    this.emit('lm-change', { value: this.value, valueAsNumber: this.valueAsNumber });
  };

  private normalizeValue(): void {
    const min = this.numeric(this.min, 0);
    const max = this.numeric(this.max, 100);
    const parsed = this.numeric(this.value, 50);

    if (max < min) return;

    const step = this.effectiveStep();
    let value = Math.min(max, Math.max(min, Number.isFinite(parsed) ? parsed : min));

    const resolved = resolveStickyPoint(value, {
      points: this.stickyPoints ?? [],
      threshold: this.stickyThreshold ?? 0,
      min,
      max,
      step: step ?? undefined,
    });
    value = resolved.value;

    let precision: number | null = null;
    if (resolved.point) {
      precision = Math.max(this.decimals(min), this.decimals(max), this.decimals(value));
    } else if (step !== null) {
      precision = Math.max(this.decimals(min), this.decimals(max), this.decimals(step));
    }
    if (precision !== null) value = Number(value.toFixed(Math.min(10, precision)));

    const normalized = String(value);
    if (normalized !== this.value) this.value = normalized;
  }

  private effectiveStep(): number | null {
    const min = this.numeric(this.min, 0);
    const max = this.numeric(this.max, 100);
    const levels = Math.floor(Number(this.levels));
    if (Number.isFinite(levels) && levels >= 1 && max > min) {
      return (max - min) / levels;
    }

    if (this.step === 'any') return null;
    const parsed = Number(this.step);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  }

  private effectiveStepAttribute(): string {
    const step = this.effectiveStep();
    return step === null ? 'any' : String(step);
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
          step=${this.stickyPoints?.length ? 'any' : this.effectiveStepAttribute()}
          .value=${this.value}
          style="--lm-slider-progress: ${this.progress}%"
          aria-label=${this.ariaLabel || nothing}
          aria-invalid=${invalid ? 'true' : nothing}
          aria-describedby=${describedBy || nothing}
          ?disabled=${this.isDisabled}
          @keydown=${this.handleKeydown}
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
