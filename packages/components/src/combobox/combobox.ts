import { html, nothing, type PropertyValues } from 'lit';
import {
  defineElement,
  FloatingController,
  floatingStyles,
  formFieldStyles,
  ItemCollectionController,
  LumbreFormControl,
  renderFloatingSurface,
  type ItemCollectionItem,
} from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { comboboxStyles } from './combobox.styles.js';

export type ComboboxSize = 'sm' | 'md' | 'lg';
export type ComboboxPresentation = 'auto' | 'popover' | 'sheet';

type ComboboxOption = ItemCollectionItem;

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/**
 * A searchable single-select combobox with adaptive popover/sheet
 * presentation and native form support.
 *
 * The input filters the slotted options while open. Selection is committed with
 * Enter or a click; the value is emitted through `lm-change`.
 *
 * @summary Form-associated combobox with a filtered option list.
 *
 * @customElement lm-combobox
 *
 * @slot - Native `<option>` or rich `lm-option` elements used as the data source.
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The label, control and help wrapper.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part control - The input wrapper.
 * @part input - The text input.
 * @part listbox - The option list.
 * @part option - An option.
 * @part help-text - The help or error message.
 * @part surface - The floating surface.
 * @part popover - The anchored popover panel.
 * @part backdrop - The sheet backdrop.
 * @part sheet - The sheet panel.
 *
 * @cssprop --lm-combobox-height - Input height.
 * @cssprop --lm-combobox-bg - Input background.
 * @cssprop --lm-combobox-fg - Text color.
 * @cssprop --lm-combobox-border - Border color.
 *
 * @fires lm-input - Emitted while typing. `detail.value` is the query.
 * @fires lm-change - Emitted when the value changes. `detail.value` is the value.
 * @fires lm-open - Emitted when the listbox opens. `detail.presentation` is effective.
 * @fires lm-close - Emitted when the listbox closes. `detail.presentation` is effective.
 */
export class LmCombobox extends LumbreFormControl {
  static styles = [formFieldStyles, floatingStyles, comboboxStyles];

  static properties = {
    ...LumbreFormControl.properties,
    size: { type: String, reflect: true },
    presentation: { type: String, reflect: true },
    placeholder: { type: String },
    open: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: ComboboxSize;
  /** Presentation request: auto, popover or sheet. */
  declare presentation: ComboboxPresentation;
  /** Text shown when nothing is selected. */
  declare placeholder: string;
  /** Whether the listbox is open. */
  declare open: boolean;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private readonly collection = new ItemCollectionController(this);
  private readonly floating = new FloatingController(this, {
    presentation: 'auto',
    placement: 'bottom-start',
    offset: 4,
    matchAnchorWidth: true,
    focusOnOpen: false,
    trapFocus: false,
    onOpen: () => {
      if (!this.open) this.open = true;
      this.emit('lm-open', { presentation: this.resolvedPresentation });
    },
    onClose: () => {
      if (this.open) {
        this.open = false;
        this.queryText = '';
        this.typing = false;
      }
      this.emit('lm-close', { presentation: this.resolvedPresentation });
    },
  });

  private queryText = '';
  private typing = false;
  private selectOnOpen = false;
  private activeIndex = -1;
  private lastValidationMessage = '';
  private seenCollectionVersion = 0;

  constructor() {
    super();
    this.size = 'md';
    this.presentation = 'auto';
    this.placeholder = '';
    this.open = false;
    this.ariaLabel = '';
  }

  /** Effective presentation for the current viewport. */
  get resolvedPresentation(): 'popover' | 'sheet' {
    return this.floating.resolvedPresentation;
  }

  private get listboxId(): string {
    return `${this.field.id}-listbox`;
  }

  private get options(): ComboboxOption[] {
    return this.collection.items;
  }

  private get selectedOption(): ComboboxOption | undefined {
    return this.options.find((option) => option.value === this.value);
  }

  private get selectedLabel(): string {
    return this.selectedOption?.label ?? (this.value ? this.value : '');
  }

  private get visibleOptions(): ComboboxOption[] {
    if (!this.typing || !this.queryText.trim()) return this.options;
    const query = normalize(this.queryText);
    return this.options.filter((option) => normalize(option.label).includes(query));
  }

  private get inputValue(): string {
    return this.open && this.typing ? this.queryText : this.selectedLabel;
  }

  override focus(options?: FocusOptions): void {
    this.inputElement()?.focus(options);
  }

  override blur(): void {
    this.inputElement()?.blur();
  }

  override click(): void {
    this.inputElement()?.click();
  }

  override formResetCallback(): void {
    super.formResetCallback();
    this.close(false);
    this.requestUpdate();
  }

  override formStateRestoreCallback(state: string | File | FormData | null): void {
    super.formStateRestoreCallback(state);
    this.close(false);
    this.requestUpdate();
  }

  override formDisabledCallback(disabled: boolean): void {
    super.formDisabledCallback(disabled);
    if (disabled) this.close(false);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('presentation')) this.floating.setPresentation(this.presentation);
    if (changed.has('open') && this.open !== this.floating.open) {
      if (this.open) this.floating.show(this.inputElement());
      else this.floating.hide({ restoreFocus: false });
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    const previousMessage = this.lastValidationMessage;
    super.updated(changed);

    if (this.collection.version !== this.seenCollectionVersion) {
      this.seenCollectionVersion = this.collection.version;
      this.normalizeValue();
    }

    if (changed.has('open') && this.open) {
      void this.updateComplete.then(() => {
        if (this.selectOnOpen) {
          this.inputElement()?.select();
          this.selectOnOpen = false;
        }
        this.scrollActiveIntoView();
      });
    }

    if (previousMessage !== this.lastValidationMessage && (this.field.touched || this.invalid)) {
      this.requestUpdate();
    }
  }

  protected override renderControl() {
    const invalid = this.field.invalid;
    const describedBy = this.field.describedBy;
    const active = this.visibleOptions[this.activeIndex];
    const activeId = this.open && active ? this.optionId(active) : undefined;

    return html`<div part="control" class="control ${invalid ? 'invalid' : ''}">
      <input
        part="input"
        class="input"
        id=${this.field.id}
        type="text"
        role="combobox"
        autocomplete="off"
        spellcheck="false"
        placeholder=${this.placeholder || msg('Select an option', { id: 'combobox.placeholder' })}
        .value=${this.inputValue}
        aria-expanded=${this.open ? 'true' : 'false'}
        aria-controls=${this.listboxId}
        aria-autocomplete="list"
        aria-activedescendant=${activeId ?? nothing}
        aria-label=${this.ariaLabel || nothing}
        aria-invalid=${invalid ? 'true' : nothing}
        aria-required=${this.required ? 'true' : nothing}
        aria-describedby=${describedBy || nothing}
        ?disabled=${this.isDisabled}
        @focus=${this.handleFocus}
        @click=${this.handleFocus}
        @blur=${this.handleBlur}
        @input=${this.handleInput}
        @keydown=${this.handleKeydown}
      />
      ${renderFloatingSurface(this.floating, { content: this.renderSurfaceContent() })}
    </div>`;
  }

  protected override validate(): void {
    const flags: ValidityStateFlags = {};

    if (this.required && !this.value) flags.valueMissing = true;
    if (this.invalid) flags.customError = true;

    let message = '';
    if (this.invalid) {
      message = this.errorMessage || msg('Invalid value', { id: 'form.invalid' });
    } else if (flags.valueMissing) {
      message =
        this.errorMessage || msg('Please select an option.', { id: 'combobox.valueMissing' });
    }

    this.lastValidationMessage = message;
    this.formControl.setValidity(flags, message, this.inputElement() ?? undefined);
  }

  private inputElement(): HTMLInputElement | null {
    return this.renderRoot.querySelector<HTMLInputElement>('.input');
  }

  private optionId(option: ComboboxOption): string {
    return `${this.field.id}-option-${this.options.indexOf(option)}`;
  }

  private firstEnabledIndex(options = this.visibleOptions): number {
    return options.findIndex((option) => !option.disabled);
  }

  private normalizeValue(): void {
    if (this.value && !this.options.some((option) => option.value === this.value)) {
      this.value = '';
    }
    this.syncFormValue();
  }

  override syncFormValue(): void {
    this.formControl.setFormValue(this.value || null);
  }

  private openList(): void {
    if (this.isDisabled || this.options.length === 0) return;
    this.selectOnOpen = true;
    const selected = this.visibleOptions.findIndex((option) => option.value === this.value);
    this.activeIndex = selected >= 0 ? selected : this.firstEnabledIndex();
    this.open = true;
  }

  private close(focusInput = true): void {
    this.queryText = '';
    this.typing = false;
    this.selectOnOpen = false;
    this.open = false;
    if (focusInput) this.inputElement()?.focus();
    this.requestUpdate();
  }

  private choose(index: number): void {
    const option = this.visibleOptions[index];
    if (!option || option.disabled) return;

    const changed = option.value !== this.value;
    this.value = option.value;
    this.syncFormValue();
    this.validate();
    this.close();

    if (changed) this.emit('lm-change', { value: option.value });
  }

  private moveActive(direction: 1 | -1): void {
    const options = this.visibleOptions;
    if (options.length === 0) return;

    let index = this.activeIndex;
    for (let step = 0; step < options.length; step += 1) {
      index = (index + direction + options.length) % options.length;
      if (!options[index]?.disabled) {
        this.activeIndex = index;
        return;
      }
    }
  }

  private scrollActiveIntoView(): void {
    const option = this.visibleOptions[this.activeIndex];
    if (!option) return;
    void this.updateComplete.then(() => {
      this.renderRoot.querySelector(`#${this.optionId(option)}`)?.scrollIntoView({
        block: 'nearest',
      });
    });
  }

  private renderListbox() {
    const options = this.visibleOptions;
    if (options.length === 0) {
      return html`<div part="empty" class="empty">
        ${msg('No options', { id: 'combobox.empty' })}
      </div>`;
    }

    return html`<div
      part="listbox"
      class="listbox"
      id=${this.listboxId}
      role="listbox"
      aria-label=${this.ariaLabel || nothing}
      aria-labelledby=${this.ariaLabel ? nothing : this.field.labelId}
      @pointerdown=${this.handleListboxPointerDown}
    >
      ${options.map(
        (option, index) =>
          html`<div
            part="option"
            id=${this.optionId(option)}
            role="option"
            class="option ${option.disabled ? 'disabled' : ''} ${
              index === this.activeIndex ? 'active' : ''
            } ${option.value === this.value ? 'selected' : ''}"
            aria-selected=${option.value === this.value ? 'true' : 'false'}
            aria-disabled=${option.disabled ? 'true' : nothing}
            @click=${() => this.choose(index)}
            @keydown=${(event: KeyboardEvent) => this.handleOptionKeydown(event, index)}
            @pointermove=${() => {
              if (!option.disabled) {
                this.activeIndex = index;
                this.requestUpdate();
              }
            }}
          >
            <span class="option-label">${option.label}</span>
            ${
              option.value === this.value
                ? html`<span class="check" aria-hidden="true">✓</span>`
                : nothing
            }
          </div>`,
      )}
    </div>`;
  }

  private renderSurfaceContent() {
    if (this.resolvedPresentation === 'sheet') {
      return html`<div
        part="sheet"
        class="sheet"
        role="dialog"
        aria-modal="true"
        aria-label=${this.ariaLabel || nothing}
        aria-labelledby=${this.ariaLabel ? nothing : this.field.labelId}
      >
        ${this.renderListbox()}
      </div>`;
    }
    return html`<div part="popover" class="popover">${this.renderListbox()}</div>`;
  }

  private readonly handleFocus = (): void => {
    if (this.isDisabled) return;
    if (!this.open) this.openList();
  };

  private readonly handleBlur = (): void => {
    queueMicrotask(() => {
      if (this.matches(':focus-within')) return;
      if (!this.open) return;
      this.close(false);
    });
  };

  private readonly handleInput = (event: Event): void => {
    if (this.isDisabled) return;
    const input = event.target as HTMLInputElement;
    this.queryText = input.value;
    this.typing = true;
    this.selectOnOpen = false;

    if (!this.open) {
      this.activeIndex = this.firstEnabledIndex();
      this.open = true;
    } else {
      this.activeIndex = this.firstEnabledIndex();
      this.requestUpdate();
    }

    this.emit('lm-input', { value: this.queryText });
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (this.isDisabled) return;

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
      case 'Home':
      case 'End': {
        event.preventDefault();
        if (!this.open) {
          this.openList();
          if (event.key === 'ArrowUp' || event.key === 'End') {
            const options = this.visibleOptions;
            for (let index = options.length - 1; index >= 0; index -= 1) {
              if (!options[index]?.disabled) {
                this.activeIndex = index;
                break;
              }
            }
          }
          return;
        }

        if (event.key === 'Home') this.activeIndex = this.firstEnabledIndex();
        else if (event.key === 'End') {
          const options = this.visibleOptions;
          for (let index = options.length - 1; index >= 0; index -= 1) {
            if (!options[index]?.disabled) {
              this.activeIndex = index;
              break;
            }
          }
        } else {
          this.moveActive(event.key === 'ArrowDown' ? 1 : -1);
        }
        this.requestUpdate();
        this.scrollActiveIntoView();
        break;
      }
      case 'Enter':
        if (!this.open) return;
        event.preventDefault();
        this.choose(this.activeIndex);
        break;
      case 'Escape':
        if (!this.open) return;
        event.preventDefault();
        this.close();
        break;
      case 'Tab':
        if (this.open) this.close(false);
        break;
      default:
        break;
    }
  };

  private readonly handleListboxPointerDown = (event: Event): void => {
    event.preventDefault();
  };

  private handleOptionKeydown(event: KeyboardEvent, index: number): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.choose(index);
  }
}

defineElement('lm-combobox', LmCombobox);

declare global {
  interface HTMLElementTagNameMap {
    'lm-combobox': LmCombobox;
  }
}
