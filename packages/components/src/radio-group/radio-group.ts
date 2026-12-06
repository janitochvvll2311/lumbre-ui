import { html, nothing, type PropertyValues } from 'lit';
import {
  defineElement,
  formFieldStyles,
  LumbreFormControl,
  type FormControlControllerOptions,
} from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import '../radio/radio.js';
import { LmRadio } from '../radio/radio.js';
import { radioGroupStyles } from './radio-group.styles.js';

export type RadioGroupOrientation = 'vertical' | 'horizontal';
export type RadioGroupSize = 'sm' | 'md' | 'lg';

/**
 * A group of radio options with a shared name, value and validation.
 *
 * @summary Form-associated radio group with roving tabindex and arrow-key navigation.
 *
 * @customElement lm-radio-group
 *
 * @slot - `lm-radio` options.
 * @slot label - Group label. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The fieldset wrapper.
 * @part label - The legend.
 * @part required - The required indicator.
 * @part options - The options wrapper.
 * @part help-text - The help or error message.
 *
 * @cssprop --lm-radio-group-gap - Gap between vertical options.
 * @cssprop --lm-radio-group-font-family - Label and help font.
 *
 * @fires lm-change - Emitted when the selected option changes. `detail.value` contains the value.
 */
export class LmRadioGroup extends LumbreFormControl {
  static styles = [formFieldStyles, radioGroupStyles];

  static properties = {
    ...LumbreFormControl.properties,
    orientation: { type: String, reflect: true },
    size: { type: String, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Layout direction. */
  declare orientation: RadioGroupOrientation;
  /** Control size, forwarded to the options. */
  declare size: RadioGroupSize;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private readonly formControlOptions: FormControlControllerOptions;
  private initialised = false;
  private readonly observer =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => this.syncRadios());
  private readonly boundRadios = new WeakSet<LmRadio>();
  private lastValidationMessage = '';

  constructor() {
    const options: FormControlControllerOptions = {};
    super(options);

    this.formControlOptions = options;
    this.orientation = 'vertical';
    this.size = 'md';
    this.ariaLabel = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();

    if (!this.initialised) {
      this.initialised = true;
      this.formControlOptions.defaultValue = this.getAttribute('value') ?? this.value;
    }

    this.observer?.observe(this, {
      attributes: true,
      subtree: true,
      attributeFilter: ['disabled', 'value'],
    });
    this.syncRadios();
    this.syncFormValue();
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    super.disconnectedCallback();
  }

  /** The associated form, when available. */
  get form(): HTMLFormElement | null {
    return this.formControl.form;
  }

  /** Current validity message. */
  get validationMessage(): string {
    return this.formControl.validationMessage;
  }

  /** Radio options owned by this group. */
  get radios(): LmRadio[] {
    return Array.from(this.querySelectorAll<LmRadio>('lm-radio')).filter(
      (radio): radio is LmRadio =>
        radio instanceof LmRadio && radio.closest('lm-radio-group') === this,
    );
  }

  private get enabledRadios(): LmRadio[] {
    return this.radios.filter((radio) => !radio.disabled && !this.isDisabled);
  }

  protected override get isFieldInvalid(): boolean {
    return super.isFieldInvalid || (this.required && !this.value);
  }

  override focus(options?: FocusOptions): void {
    const radios = this.enabledRadios;
    const selected = radios.find((radio) => radio.value === this.value) ?? radios[0];
    selected?.focus(options);
  }

  override blur(): void {
    const active = document.activeElement as LmRadio | null;
    const target =
      active && this.radios.includes(active)
        ? active
        : this.radios.find((radio) => radio.matches(':focus-within'));

    target?.blur();
  }

  setCustomValidity(message: string): void {
    this.invalid = message.length > 0;
    this.errorMessage = message;
    this.validate();
    this.requestUpdate();
  }

  override formResetCallback(): void {
    super.formResetCallback();
    this.syncRadios();
    this.requestUpdate();
  }

  override formStateRestoreCallback(state: string | File | FormData | null): void {
    super.formStateRestoreCallback(state);
    this.syncRadios();
    this.requestUpdate();
  }

  override syncFormValue(): void {
    this.formControl.setFormValue(this.value || null);
  }

  protected override firstUpdated(): void {
    super.firstUpdated();
    this.syncRadios();
  }

  protected override updated(changed: PropertyValues<this>): void {
    const previousMessage = this.lastValidationMessage;
    super.updated(changed);
    this.syncRadios();

    if (previousMessage !== this.lastValidationMessage && (this.field.touched || this.invalid)) {
      this.requestUpdate();
    }
  }

  private readonly handleSlotChange = (): void => {
    this.syncRadios();
  };

  private readonly handleRadioSelect = (event: Event): void => {
    event.stopPropagation();
    if (this.isDisabled) return;

    const detail = (event as CustomEvent<{ value: string }>).detail;
    this.selectValue(detail.value);
  };

  private readonly handleRadioDeselect = (event: Event): void => {
    event.stopPropagation();
    if (this.isDisabled) return;

    const detail = (event as CustomEvent<{ value: string }>).detail;
    if (this.value !== detail.value) return;

    this.markTouched();
    this.value = '';
    this.syncFormValue();
    this.syncRadios();
    this.validate();
    this.emit('lm-change', { value: '' });
    this.requestUpdate();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;

    const radios = this.enabledRadios;
    if (radios.length === 0) return;

    const active = this.shadowRoot?.activeElement as LmRadio | null;
    let index = active ? radios.indexOf(active) : -1;
    if (index < 0) {
      index = radios.findIndex((radio) => radio.value === this.value);
    }
    if (index < 0) index = 0;

    let next = index;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      next = (index + 1) % radios.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      next = (index - 1 + radios.length) % radios.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = radios.length - 1;
    }

    event.preventDefault();
    const target = radios[next];
    target?.focus();
    if (target) this.selectValue(target.value);
  };

  private selectValue(value: string): void {
    if (value === this.value) return;

    this.value = value;
    this.syncFormValue();
    this.syncRadios();
    this.validate();
    this.emit('lm-change', { value });
    this.requestUpdate();
  }

  private syncRadios(): void {
    const radios = this.radios;
    const disabled = this.isDisabled;
    const invalid = this.field.invalid;

    for (const radio of radios) {
      if (!this.boundRadios.has(radio)) {
        radio.addEventListener('lm-radio-select', this.handleRadioSelect);
        radio.addEventListener('lm-radio-deselect', this.handleRadioDeselect);
        this.boundRadios.add(radio);
      }

      radio.size = this.size;
      radio.checked = radio.value === this.value;
      radio.invalid = invalid;
      radio.setGroupDisabled(disabled);
      radio.setTabIndex(-1);
    }

    const enabled = radios.filter((radio) => !radio.disabled && !disabled);
    const selected = enabled.find((radio) => radio.value === this.value);
    const tabbable = selected ?? enabled[0];

    for (const radio of enabled) {
      radio.setTabIndex(radio === tabbable ? 0 : -1);
    }
  }

  protected override validate(): void {
    const flags: ValidityStateFlags = {};

    if (this.required && !this.value) flags.valueMissing = true;
    if (this.invalid) flags.customError = true;

    let message = '';
    if (this.invalid) {
      message = this.errorMessage || msg('Invalid value', { id: 'radioGroup.invalid' });
    } else if (flags.valueMissing) {
      message =
        this.errorMessage || msg('Please select an option.', { id: 'radioGroup.valueMissing' });
    }

    this.lastValidationMessage = message;
    this.formControl.setValidity(flags, message, this.radios[0]);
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
      <fieldset
        part="field"
        class="field"
        role="radiogroup"
        aria-label=${this.ariaLabel || nothing}
        aria-labelledby=${this.ariaLabel ? nothing : this.field.labelId}
        aria-required=${this.required ? 'true' : nothing}
        aria-invalid=${invalid ? 'true' : nothing}
        aria-describedby=${describedBy || nothing}
        @keydown=${this.handleKeydown}
      >
        <legend part="label" class="label" id=${this.field.labelId}>
          <slot name="label">${this.label}</slot>
          ${
            this.required
              ? html`<span part="required" class="required" aria-hidden="true">*</span>`
              : nothing
          }
        </legend>

        <div part="options" class="options">
          <slot @slotchange=${this.handleSlotChange}></slot>
        </div>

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
      </fieldset>
    `;
  }
}

defineElement('lm-radio-group', LmRadioGroup);

declare global {
  interface HTMLElementTagNameMap {
    'lm-radio-group': LmRadioGroup;
  }
}
