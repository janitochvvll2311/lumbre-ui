import { html, nothing, type PropertyValues } from 'lit';
import { createId, defineElement, FormControlController, LumbreElement } from '@lumbre-ui/core';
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
export class LmRadioGroup extends LumbreElement {
  static formAssociated = true;

  static styles = radioGroupStyles;

  static properties = {
    orientation: { type: String, reflect: true },
    size: { type: String, reflect: true },
    name: { type: String, reflect: true },
    value: { type: String },
    label: { type: String },
    helpText: { attribute: 'help-text', type: String },
    errorMessage: { attribute: 'error-message', type: String },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Layout direction. */
  declare orientation: RadioGroupOrientation;
  /** Control size, forwarded to the options. */
  declare size: RadioGroupSize;
  /** Form field name. */
  declare name: string;
  /** Selected value. */
  declare value: string;
  /** Visible group label. */
  declare label: string;
  /** Help text shown below the options. */
  declare helpText: string;
  /** Error message shown when the group is invalid. */
  declare errorMessage: string;
  /** Whether a selection is required. */
  declare required: boolean;
  /** Disables the group and its options. */
  declare disabled: boolean;
  /** Forces the invalid state and message. */
  declare invalid: boolean;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private defaultValue = '';
  private initialised = false;
  private readonly formControl = new FormControlController(this);
  private readonly generatedId = createId('lm-radio-group');
  private readonly observer =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => this.syncRadios());
  private readonly boundRadios = new WeakSet<LmRadio>();
  private touched = false;
  private hasHelpSlot = false;
  private lastValidationMessage = '';
  private suppressInvalidEvent = false;

  constructor() {
    super();
    this.orientation = 'vertical';
    this.size = 'md';
    this.name = '';
    this.value = '';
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
      this.defaultValue = this.getAttribute('value') ?? this.value;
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

  private get helpId(): string {
    return `${this.generatedId}-help`;
  }

  private get errorId(): string {
    return `${this.generatedId}-error`;
  }

  private get labelId(): string {
    return `${this.generatedId}-label`;
  }

  private get isDisabled(): boolean {
    return this.formControl.disabled;
  }

  private get isInvalid(): boolean {
    return this.invalid || (this.touched && this.required && !this.value);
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
    this.syncRadios();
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
    this.syncRadios();
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.value = typeof state === 'string' ? state : '';
    this.touched = false;
    this.syncRadios();
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.formControl.formDisabledCallback(disabled);
    this.syncRadios();
  }

  protected override firstUpdated(): void {
    this.syncRadios();
    this.syncFormValue();
    this.validate();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('value') || changed.has('name') || changed.has('disabled')) {
      this.syncFormValue();
    }

    if (
      changed.has('value') ||
      changed.has('disabled') ||
      changed.has('size') ||
      changed.has('invalid') ||
      changed.has('required')
    ) {
      this.syncRadios();
    }

    const needsValidation = ['value', 'required', 'invalid', 'errorMessage'].some((property) =>
      changed.has(property as keyof LmRadioGroup),
    );

    if (needsValidation) {
      const previousMessage = this.lastValidationMessage;
      this.validate();
      if (previousMessage !== this.lastValidationMessage && (this.touched || this.invalid)) {
        this.requestUpdate();
      }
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

    this.touched = true;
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

  private readonly handleInvalid = (): void => {
    if (this.suppressInvalidEvent) return;

    this.touched = true;
    this.validate();
    this.syncRadios();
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
    const invalid = this.isInvalid;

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

  private syncFormValue(): void {
    this.formControl.setFormValue(this.value || null);
  }

  private validate(): void {
    const flags: ValidityStateFlags = {};

    if (this.required && !this.value) flags.valueMissing = true;
    if (this.invalid) flags.customError = true;

    let message = '';
    if (this.invalid) {
      message = this.errorMessage || 'Invalid value';
    } else if (flags.valueMissing) {
      message = this.errorMessage || 'Please select an option.';
    }

    this.lastValidationMessage = message;
    this.formControl.setValidity(flags, message, this.radios[0]);
  }

  protected render() {
    const invalid = this.isInvalid;
    const errorText = invalid
      ? this.errorMessage || this.lastValidationMessage || 'Invalid value'
      : '';
    const helpVisible = this.helpText.length > 0 || this.hasHelpSlot;
    const describedBy = errorText ? this.errorId : helpVisible ? this.helpId : '';

    return html`
      <fieldset
        part="field"
        class="field"
        role="radiogroup"
        aria-label=${this.ariaLabel || nothing}
        aria-labelledby=${this.ariaLabel ? nothing : this.labelId}
        aria-required=${this.required ? 'true' : nothing}
        aria-invalid=${invalid ? 'true' : nothing}
        aria-describedby=${describedBy || nothing}
        @keydown=${this.handleKeydown}
      >
        <legend part="label" class="label" id=${this.labelId}>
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
