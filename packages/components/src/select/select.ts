import { html, nothing, type PropertyValues } from 'lit';
import {
  createId,
  defineElement,
  FormControlController,
  LumbreElement,
  ViewportController,
} from '@lumbre-ui/core';
import { selectStyles } from './select.styles.js';

export type SelectSize = 'sm' | 'md' | 'lg';
export type SelectPresentation = 'auto' | 'popover' | 'sheet';

interface SelectOption {
  value: string;
  label: string;
  disabled: boolean;
  selected: boolean;
}

/**
 * A select with a custom listbox, adaptive popover/sheet presentation and native form support.
 *
 * @summary Form-associated select with a slotted option list.
 *
 * @customElement lm-select
 *
 * @slot - Native `<option>` elements used as the data source.
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The label, trigger and help wrapper.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part trigger - The trigger button.
 * @part value - The selected label or placeholder.
 * @part listbox - The option list.
 * @part option - An option.
 * @part help-text - The help or error message.
 * @part backdrop - The sheet backdrop.
 * @part sheet - The sheet panel.
 *
 * @cssprop --lm-select-height - Trigger height.
 * @cssprop --lm-select-bg - Trigger background.
 * @cssprop --lm-select-fg - Text color.
 * @cssprop --lm-select-border - Border color.
 *
 * @fires lm-change - Emitted when the value changes. `detail.value` contains the value.
 * @fires lm-open - Emitted when the listbox opens. `detail.presentation` contains the presentation.
 * @fires lm-close - Emitted when the listbox closes. `detail.presentation` contains the presentation.
 */
export class LmSelect extends LumbreElement {
  static formAssociated = true;

  static styles = selectStyles;

  static properties = {
    size: { type: String, reflect: true },
    presentation: { type: String, reflect: true },
    name: { type: String, reflect: true },
    value: { type: String },
    label: { type: String },
    helpText: { attribute: 'help-text', type: String },
    errorMessage: { attribute: 'error-message', type: String },
    placeholder: { type: String },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: SelectSize;
  /** Presentation request: auto, popover or sheet. */
  declare presentation: SelectPresentation;
  /** Form field name. */
  declare name: string;
  /** Selected value. */
  declare value: string;
  /** Visible label. */
  declare label: string;
  /** Help text shown below the trigger. */
  declare helpText: string;
  /** Error message shown when the field is invalid. */
  declare errorMessage: string;
  /** Text shown when nothing is selected. */
  declare placeholder: string;
  /** Whether a selection is required. */
  declare required: boolean;
  /** Disables interaction and form submission. */
  declare disabled: boolean;
  /** Forces the invalid state and message. */
  declare invalid: boolean;
  /** Whether the listbox is open. */
  declare open: boolean;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private defaultValue = '';
  private valueInitialised = false;
  private readonly formControl = new FormControlController(this);
  private readonly viewport = new ViewportController(this);
  private readonly generatedId = createId('lm-select');
  private touched = false;
  private hasHelpSlot = false;
  private lastValidationMessage = '';
  private suppressInvalidEvent = false;
  private activeIndex = -1;
  private typeahead = '';
  private typeaheadTimer: number | undefined;
  private scrollLock: string | null = null;
  private modalActive = false;

  constructor() {
    super();
    this.size = 'md';
    this.presentation = 'auto';
    this.name = '';
    this.value = '';
    this.label = '';
    this.helpText = '';
    this.errorMessage = '';
    this.placeholder = '';
    this.required = false;
    this.disabled = false;
    this.invalid = false;
    this.open = false;
    this.ariaLabel = '';
    this.addEventListener('invalid', this.handleInvalid);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener('click', this.handleDocumentClick);
    this.initializeValue();
    this.syncFormValue();
  }

  override disconnectedCallback(): void {
    document.removeEventListener('click', this.handleDocumentClick);
    this.open = false;
    this.modalActive = false;
    this.unlockScroll();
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

  /** Effective presentation for the current viewport. */
  get resolvedPresentation(): 'popover' | 'sheet' {
    if (this.presentation !== 'auto') return this.presentation;
    return this.viewport.current === 'mobile' ? 'sheet' : 'popover';
  }

  private get triggerId(): string {
    return `${this.generatedId}-trigger`;
  }

  private get labelId(): string {
    return `${this.generatedId}-label`;
  }

  private get listboxId(): string {
    return `${this.generatedId}-listbox`;
  }

  private get helpId(): string {
    return `${this.generatedId}-help`;
  }

  private get errorId(): string {
    return `${this.generatedId}-error`;
  }

  private get isDisabled(): boolean {
    return this.formControl.disabled;
  }

  private get options(): SelectOption[] {
    return Array.from(this.querySelectorAll<HTMLOptionElement>('option')).map((option) => ({
      value: option.value,
      label: option.label || option.textContent?.trim() || option.value,
      disabled: option.disabled,
      selected: option.defaultSelected,
    }));
  }

  private get selectedOption(): SelectOption | undefined {
    return this.options.find((option) => option.value === this.value);
  }

  private get selectedLabel(): string {
    return this.selectedOption?.label ?? '';
  }

  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLButtonElement>('.trigger')?.focus(options);
  }

  override blur(): void {
    this.renderRoot.querySelector<HTMLButtonElement>('.trigger')?.blur();
  }

  override click(): void {
    this.renderRoot.querySelector<HTMLButtonElement>('.trigger')?.click();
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
    this.close();
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.value = typeof state === 'string' ? state : '';
    this.touched = false;
    this.close();
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.formControl.formDisabledCallback(disabled);
    if (disabled) this.close();
  }

  protected override firstUpdated(): void {
    this.dataset.presentation = this.resolvedPresentation;
    this.syncFormValue();
    this.validate();
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.dataset.presentation = this.resolvedPresentation;

    const modal = this.open && this.resolvedPresentation === 'sheet';
    if (modal !== this.modalActive) {
      this.modalActive = modal;

      if (modal) {
        this.lockScroll();
        void this.updateComplete.then(() => this.focusListbox());
      } else {
        this.unlockScroll();
        this.focus();
      }
    }

    if (changed.has('value') || changed.has('name') || changed.has('disabled')) {
      this.syncFormValue();
    }

    if (changed.has('value')) {
      this.normalizeValue();
      const selected = this.options.findIndex((option) => option.value === this.value);
      if (this.open) {
        this.activeIndex = selected >= 0 ? selected : this.firstEnabledIndex();
        this.scrollActiveIntoView();
      }
    }

    const needsValidation = ['value', 'required', 'invalid', 'errorMessage'].some((property) =>
      changed.has(property as keyof LmSelect),
    );

    if (needsValidation) {
      const previousMessage = this.lastValidationMessage;
      this.validate();
      if (previousMessage !== this.lastValidationMessage && (this.touched || this.invalid)) {
        this.requestUpdate();
      }
    }
  }

  private readonly handleDocumentClick = (event: MouseEvent): void => {
    if (!this.open) return;
    if (event.composedPath().includes(this)) return;
    this.close();
  };

  private readonly handleSlotChange = (): void => {
    this.initializeValue();
    this.normalizeValue();
    this.requestUpdate();
  };

  private readonly handleTriggerClick = (): void => {
    if (this.isDisabled) return;
    if (this.open) {
      this.close();
    } else {
      this.openMenu();
    }
  };

  private readonly handleTriggerKeydown = (event: KeyboardEvent): void => {
    if (this.isDisabled) return;

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
      case 'Home':
      case 'End': {
        event.preventDefault();
        if (!this.open) {
          this.openMenu(event.key === 'ArrowUp' || event.key === 'End' ? 'last' : 'first');
          return;
        }

        if (event.key === 'Home') {
          this.activeIndex = this.firstEnabledIndex();
        } else if (event.key === 'End') {
          this.activeIndex = this.lastEnabledIndex();
        } else {
          this.moveActive(event.key === 'ArrowDown' ? 1 : -1);
        }
        this.requestUpdate();
        this.scrollActiveIntoView();
        break;
      }
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (this.open) {
          this.choose(this.activeIndex);
        } else {
          this.openMenu();
        }
        break;
      case 'Escape':
        if (this.open) {
          event.preventDefault();
          this.close(true);
        }
        break;
      case 'Tab':
        if (this.open && this.resolvedPresentation === 'sheet') {
          event.preventDefault();
          this.focusListbox();
        } else {
          this.close();
        }
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault();
          this.handleTypeahead(event.key);
        }
        break;
    }
  };

  private readonly handleOptionClick = (index: number): void => {
    const option = this.options[index];

    if (!option || option.disabled) {
      if (this.resolvedPresentation === 'sheet') {
        this.focusListbox();
      } else {
        this.focus();
      }
      return;
    }

    this.choose(index);
  };

  private readonly handleOptionPointerMove = (index: number): void => {
    if (this.options[index]?.disabled) return;
    if (this.activeIndex === index) return;
    this.activeIndex = index;
    this.requestUpdate();
  };

  private readonly handleOptionKeydown = (event: KeyboardEvent): void => {
    this.handleTriggerKeydown(event);
  };

  private readonly handleBackdropKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close(true);
    }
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

  private initializeValue(): void {
    if (this.valueInitialised) return;

    const attribute = this.getAttribute('value');
    if (attribute !== null) {
      this.defaultValue = attribute;
      this.valueInitialised = true;
      return;
    }

    if (this.value) {
      this.defaultValue = this.value;
      this.valueInitialised = true;
      return;
    }

    const options = this.options;
    if (options.length === 0) return;

    const selected = options.find((option) => option.selected && !option.disabled);
    const first = options.find((option) => !option.disabled);
    this.value = selected?.value ?? (this.placeholder ? '' : (first?.value ?? ''));
    this.defaultValue = this.value;
    this.valueInitialised = true;
    this.syncFormValue();
    this.validate();
  }

  private normalizeValue(): void {
    if (!this.value || this.options.length === 0) return;
    if (this.options.some((option) => option.value === this.value)) return;

    this.value = '';
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  private handleTypeahead(character: string): void {
    window.clearTimeout(this.typeaheadTimer);
    const value = character.toLowerCase();
    this.typeahead = this.typeahead.endsWith(value) ? value : this.typeahead + value;
    this.typeaheadTimer = window.setTimeout(() => {
      this.typeahead = '';
    }, 500);

    if (!this.open) this.openMenu();

    const options = this.options;
    const start = this.activeIndex >= 0 ? this.activeIndex + 1 : 0;

    for (let step = 0; step < options.length; step += 1) {
      const index = (start + step) % options.length;
      const option = options[index];
      if (option && !option.disabled && option.label.toLowerCase().startsWith(this.typeahead)) {
        this.activeIndex = index;
        this.requestUpdate();
        this.scrollActiveIntoView();
        return;
      }
    }
  }

  private focusListbox(): void {
    this.renderRoot.querySelector<HTMLElement>('.listbox')?.focus({ preventScroll: true });
  }

  private scrollActiveIntoView(): void {
    if (this.activeIndex < 0) return;

    void this.updateComplete.then(() => {
      this.renderRoot
        .querySelector(`#${this.optionId(this.activeIndex)}`)
        ?.scrollIntoView({ block: 'nearest' });
    });
  }

  private lockScroll(): void {
    if (this.scrollLock !== null) return;
    this.scrollLock = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }

  private unlockScroll(): void {
    if (this.scrollLock === null) return;
    document.body.style.overflow = this.scrollLock;
    this.scrollLock = null;
  }

  private openMenu(direction: 'first' | 'last' = 'first'): void {
    if (this.isDisabled || this.options.length === 0) return;

    const selected = this.options.findIndex((option) => option.value === this.value);
    const preferred =
      selected >= 0
        ? selected
        : direction === 'last'
          ? this.lastEnabledIndex()
          : this.firstEnabledIndex();

    this.open = true;
    this.activeIndex = preferred;
    this.emit('lm-open', { presentation: this.resolvedPresentation });
    this.requestUpdate();
    this.scrollActiveIntoView();
  }

  private close(focusTrigger = false): void {
    if (!this.open) return;

    this.open = false;
    this.unlockScroll();
    this.emit('lm-close', { presentation: this.resolvedPresentation });
    this.requestUpdate();

    if (focusTrigger) this.focus();
  }

  private choose(index: number): void {
    const option = this.options[index];
    if (!option || option.disabled) return;

    const changed = option.value !== this.value;
    this.value = option.value;
    this.syncFormValue();
    this.validate();
    this.close(true);

    if (changed) this.emit('lm-change', { value: option.value });
    this.requestUpdate();
  }

  private moveActive(delta: number): void {
    const options = this.options;
    if (options.length === 0) return;

    let index = this.activeIndex;
    for (let step = 0; step < options.length; step += 1) {
      index = (index + delta + options.length) % options.length;
      if (!options[index]?.disabled) {
        this.activeIndex = index;
        return;
      }
    }
  }

  private firstEnabledIndex(): number {
    return this.options.findIndex((option) => !option.disabled);
  }

  private lastEnabledIndex(): number {
    for (let index = this.options.length - 1; index >= 0; index -= 1) {
      if (!this.options[index]?.disabled) return index;
    }
    return -1;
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
    this.formControl.setValidity(
      flags,
      message,
      this.renderRoot.querySelector<HTMLButtonElement>('.trigger') ?? undefined,
    );
  }

  private optionId(index: number): string {
    return `${this.generatedId}-option-${index}`;
  }

  private renderListbox() {
    if (this.options.length === 0) {
      return html`<div class="empty">No options</div>`;
    }

    return html`
      <div
        part="listbox"
        class="listbox"
        id=${this.listboxId}
        role="listbox"
        tabindex="-1"
        aria-label=${this.ariaLabel || nothing}
        aria-labelledby=${this.ariaLabel ? nothing : this.labelId}
        aria-activedescendant=${this.activeIndex >= 0 ? this.optionId(this.activeIndex) : nothing}
        @keydown=${this.handleTriggerKeydown}
      >
        ${this.options.map(
          (option, index) => html`
            <div
              part="option"
              id=${this.optionId(index)}
              role="option"
              class="option ${option.disabled ? 'disabled' : ''} ${
                index === this.activeIndex ? 'active' : ''
              } ${option.value === this.value ? 'selected' : ''}"
              aria-selected=${option.value === this.value ? 'true' : 'false'}
              aria-disabled=${option.disabled ? 'true' : nothing}
              @click=${() => this.handleOptionClick(index)}
              @keydown=${this.handleOptionKeydown}
              @pointermove=${() => this.handleOptionPointerMove(index)}
            >
              ${option.label}
              ${
                option.value === this.value
                  ? html`<span class="check" aria-hidden="true">✓</span>`
                  : nothing
              }
            </div>
          `,
        )}
      </div>
    `;
  }

  protected render() {
    const invalid = this.invalid || (this.touched && this.required && !this.value);
    const errorText = invalid
      ? this.errorMessage || this.lastValidationMessage || 'Invalid value'
      : '';
    const helpVisible = this.helpText.length > 0 || this.hasHelpSlot;
    const describedBy = errorText ? this.errorId : helpVisible ? this.helpId : '';
    const activeId =
      this.open && this.activeIndex >= 0 ? this.optionId(this.activeIndex) : undefined;

    return html`
      <div part="field" class="field">
        <label part="label" class="label" id=${this.labelId} for=${this.triggerId}>
          <slot name="label">${this.label}</slot>
          ${
            this.required
              ? html`<span part="required" class="required" aria-hidden="true">*</span>`
              : nothing
          }
        </label>

        <button
          part="trigger"
          class="trigger ${invalid ? 'invalid' : ''}"
          id=${this.triggerId}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded=${this.open ? 'true' : 'false'}
          aria-controls=${this.listboxId}
          aria-activedescendant=${activeId ?? nothing}
          aria-label=${this.ariaLabel || nothing}
          aria-invalid=${invalid ? 'true' : nothing}
          aria-required=${this.required ? 'true' : nothing}
          aria-describedby=${describedBy || nothing}
          ?disabled=${this.isDisabled}
          @click=${this.handleTriggerClick}
          @keydown=${this.handleTriggerKeydown}
        >
          <span part="value" class="value ${this.selectedLabel ? '' : 'placeholder'}">
            ${this.selectedLabel || this.placeholder || 'Select an option'}
          </span>
          <span class="chevron" aria-hidden="true"></span>
        </button>

        ${
          this.open
            ? this.resolvedPresentation === 'sheet'
              ? html`
                  <div
                    part="backdrop"
                    class="backdrop"
                    @click=${() => this.close(true)}
                    @keydown=${this.handleBackdropKeydown}
                  ></div>
                  <div
                    part="sheet"
                    class="sheet"
                    role="dialog"
                    aria-modal="true"
                    aria-label=${this.ariaLabel || nothing}
                    aria-labelledby=${this.ariaLabel ? nothing : this.labelId}
                  >
                    ${this.renderListbox()}
                  </div>
                `
              : html`<div part="popover" class="popover">${this.renderListbox()}</div>`
            : nothing
        }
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
        <slot style="display: none" @slotchange=${this.handleSlotChange}></slot>
        <div class="live" role="status">${errorText}</div>
      </div>
    `;
  }
}

defineElement('lm-select', LmSelect);

declare global {
  interface HTMLElementTagNameMap {
    'lm-select': LmSelect;
  }
}
