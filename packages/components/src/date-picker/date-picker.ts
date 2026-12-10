import { html, nothing, type PropertyValues } from 'lit';
import {
  ConfirmationDraft,
  createId,
  defineElement,
  FloatingController,
  floatingStyles,
  formFieldStyles,
  LumbreFormControl,
  pickerFooterStyles,
  renderFloatingSurface,
  renderPickerFooter,
  type FloatingAnchor,
  type FormControlControllerOptions,
  type PickerConfirmation,
} from '@lumbre-ui/core';
import { enableLocaleUpdates, getLocale, msg } from '@lumbre-ui/core/i18n';
import '../calendar/calendar.js';
import type { LmCalendar } from '../calendar/calendar.js';
import { parseISODate } from '../calendar/date-utils.js';
import { datePickerStyles } from './date-picker.styles.js';

export type DatePickerSize = 'sm' | 'md' | 'lg';
export type DatePickerPresentation = 'auto' | 'popover' | 'sheet';

const CALENDAR_ICON = html`<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d="M8 2v4" />
  <path d="M16 2v4" />
  <rect width="18" height="18" x="3" y="4" rx="2" />
  <path d="M3 10h18" />
</svg>`;

/**
 * A form-associated date picker with a localized calendar and adaptive overlay.
 *
 * The trigger shows the selected date as text and opens an `lm-calendar` in an
 * anchored popover or a bottom sheet. The submitted value is always the ISO
 * date (`YYYY-MM-DD`); the visible text follows the active locale.
 *
 * @summary Form-associated date picker with popover or sheet calendar.
 *
 * @customElement lm-date-picker
 *
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The label, trigger and help wrapper.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part trigger - The trigger button.
 * @part icon - The calendar icon.
 * @part value - The selected date or placeholder.
 * @part help-text - The help or error message.
 * @part surface - The floating surface.
 * @part popover - The anchored popover panel.
 * @part backdrop - The sheet backdrop.
 * @part sheet - The sheet panel.
 * @part sheet-header - The sheet title and close button row.
 * @part sheet-title - The sheet title.
 * @part close - The sheet close button.
 * @part calendar - The nested calendar element.
 * @part footer - The confirmation row when required.
 * @part cancel - The cancel button.
 * @part done - The confirmation button.
 *
 * @cssprop --lm-date-picker-height - Trigger height.
 * @cssprop --lm-date-picker-bg - Trigger background.
 * @cssprop --lm-date-picker-fg - Text color.
 * @cssprop --lm-date-picker-border - Border color.
 *
 * @fires lm-change - Emitted when the selected date changes. `detail.value` is an ISO date.
 * @fires lm-open - Emitted when the calendar opens. `detail.presentation` is effective.
 * @fires lm-close - Emitted when the calendar closes. `detail.presentation` is effective.
 */
export class LmDatePicker extends LumbreFormControl {
  static styles = [formFieldStyles, floatingStyles, pickerFooterStyles, datePickerStyles];

  static properties = {
    ...LumbreFormControl.properties,
    size: { type: String, reflect: true },
    presentation: { type: String, reflect: true },
    confirmation: { type: String, reflect: true },
    placeholder: { type: String },
    open: { type: Boolean, reflect: true },
    min: { type: String },
    max: { type: String },
    locale: { type: String },
    firstDayOfWeek: { attribute: 'first-day-of-week', type: Number },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: DatePickerSize;
  /** Presentation request: auto, popover or sheet. */
  declare presentation: DatePickerPresentation;
  /** Confirmation policy: auto, always or never. */
  declare confirmation: PickerConfirmation;
  /** Text shown when no date is selected. */
  declare placeholder: string;
  /** Whether the calendar is open. */
  declare open: boolean;
  /** Minimum selectable ISO date. */
  declare min: string;
  /** Maximum selectable ISO date. */
  declare max: string;
  /** BCP 47 locale override for the displayed date and calendar. */
  declare locale: string;
  /** First day of the week: 0 = Sunday … 6 = Saturday. Derived from the locale when unset. */
  declare firstDayOfWeek: number | undefined;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private readonly dialogId = createId('lm-date-picker');
  private readonly formControlOptions: FormControlControllerOptions;
  private valueInitialised = false;
  private lastValidationMessage = '';
  private readonly floating = new FloatingController(this, {
    presentation: 'auto',
    placement: 'bottom-start',
    offset: 6,
    focusOnOpen: false,
    restoreFocus: true,
    onOpen: () => {
      this.draft.open();
      if (!this.open) this.open = true;
      this.emit('lm-open', { presentation: this.resolvedPresentation });
      void this.updateComplete.then(() => this.calendar?.focus());
    },
    onClose: () => {
      this.draft.cancel();
      if (this.open) this.open = false;
      this.emit('lm-close', { presentation: this.resolvedPresentation });
    },
    onPresentationChange: () => {
      if (this.open) void this.updateComplete.then(() => this.calendar?.focus());
    },
  });

  private readonly draft = new ConfirmationDraft<string>({
    mode: () => this.confirmation,
    presentation: () => this.resolvedPresentation,
    read: () => this.value,
    write: (value, emitChange) => {
      const changed = value !== this.value;
      this.value = value;
      this.syncFormValue();
      this.validate();
      if (emitChange && changed) this.emit('lm-change', { value });
      this.requestUpdate();
    },
  });

  constructor() {
    const options: FormControlControllerOptions = {};
    super(options);
    this.formControlOptions = options;

    this.size = 'md';
    this.presentation = 'auto';
    this.confirmation = 'auto';
    this.placeholder = '';
    this.open = false;
    this.min = '';
    this.max = '';
    this.locale = '';
    this.ariaLabel = '';
    enableLocaleUpdates(this, () => this.validate());
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.initializeValue();
    this.syncFormValue();
    this.addEventListener('focusout', this.handleFocusOut);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('focusout', this.handleFocusOut);
    this.open = false;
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
    return this.floating.resolvedPresentation;
  }

  /** Whether the open picker requires an explicit confirmation. */
  get requiresConfirmation(): boolean {
    return this.draft.requiresConfirmation;
  }

  private get triggerId(): string {
    return `${this.field.id}-trigger`;
  }

  private get calendar(): LmCalendar | null {
    return this.renderRoot?.querySelector<LmCalendar>('lm-calendar') ?? null;
  }

  private get dialogLabel(): string {
    return msg('Choose date', { id: 'datePicker.dialogLabel' });
  }

  private get resolvedLocale(): string {
    return this.locale || getLocale();
  }

  private get displayValue(): string {
    const date = parseISODate(this.value);
    if (!date) return '';
    try {
      return new Intl.DateTimeFormat(this.resolvedLocale, {
        dateStyle: 'medium',
        timeZone: 'UTC',
      }).format(date);
    } catch {
      return this.value;
    }
  }

  private get minDate(): string {
    return parseISODate(this.min) ? this.min : '';
  }

  private get maxDate(): string {
    return parseISODate(this.max) ? this.max : '';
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

  setCustomValidity(message: string): void {
    this.invalid = message.length > 0;
    this.errorMessage = message;
    this.validate();
    this.requestUpdate();
  }

  override formResetCallback(): void {
    this.draft.reset();
    super.formResetCallback();
    this.close();
    this.requestUpdate();
  }

  override formStateRestoreCallback(state: string | File | FormData | null): void {
    this.draft.reset();
    super.formStateRestoreCallback(state);
    this.close();
    this.requestUpdate();
  }

  override formDisabledCallback(disabled: boolean): void {
    super.formDisabledCallback(disabled);
    if (disabled) this.close();
  }

  protected override firstUpdated(): void {
    super.firstUpdated();
    this.initializeValue();
    this.syncFormValue();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('presentation')) this.floating.setPresentation(this.presentation);
    if (changed.has('open') && this.open !== this.floating.open) {
      if (this.open) this.floating.show(this.triggerElement());
      else this.floating.hide();
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('value') && this.value && !parseISODate(this.value)) {
      this.value = '';
      this.syncFormValue();
      return;
    }

    const previousMessage = this.lastValidationMessage;
    super.updated(changed);

    if (previousMessage !== this.lastValidationMessage && (this.field.touched || this.invalid)) {
      this.requestUpdate();
    }
  }

  private initializeValue(): void {
    if (this.valueInitialised) return;
    this.valueInitialised = true;

    const attribute = this.getAttribute('value');
    this.formControlOptions.defaultValue = attribute ?? this.value;
    if (this.value && !parseISODate(this.value)) this.value = '';
    this.syncFormValue();
    this.validate();
  }

  private triggerElement(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('.trigger');
  }

  private readonly handleTriggerClick = (): void => {
    if (this.isDisabled) return;
    if (this.open) this.close();
    else this.openPicker();
  };

  private readonly handleTriggerKeydown = (event: KeyboardEvent): void => {
    if (this.isDisabled) return;

    switch (event.key) {
      case 'ArrowDown':
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!this.open) this.openPicker();
        break;
      case 'Escape':
        if (this.open) {
          event.preventDefault();
          this.close(true);
        }
        break;
      default:
        break;
    }
  };

  private readonly handleCalendarChange = (event: CustomEvent<{ value: string }>): void => {
    event.stopPropagation();
    const value = event.detail?.value ?? '';
    if (!parseISODate(value)) return;

    const confirming = this.draft.isActive;
    this.draft.update(value);
    if (!confirming) this.close(true);
    this.requestUpdate();
  };

  private readonly handleDone = (): void => {
    this.draft.confirm();
    this.close(true);
  };

  private readonly handleCancel = (): void => {
    this.draft.cancel();
    this.close(true);
  };

  private readonly handleSheetClose = (): void => {
    this.handleCancel();
  };

  private isInside(node: EventTarget | null): boolean {
    if (!(node instanceof Node)) return false;
    if (this.contains(node) || this.shadowRoot?.contains(node)) return true;
    const root = node.getRootNode();
    if (root instanceof ShadowRoot) {
      const host = root.host;
      return this === host || this.contains(host) || Boolean(this.shadowRoot?.contains(host));
    }
    return false;
  }

  private readonly handleFocusOut = (event: FocusEvent): void => {
    if (!this.open) return;
    if (this.isInside(event.relatedTarget)) return;
    if (
      !event.relatedTarget &&
      (this.shadowRoot?.activeElement || document.activeElement === this)
    ) {
      return;
    }
    if (!event.relatedTarget && this.draft.isActive) return;
    this.floating.hide({ restoreFocus: false });
  };

  private openPicker(): void {
    if (this.isDisabled) return;
    this.floating.show(this.triggerElement() as FloatingAnchor);
  }

  private close(focusTrigger = false): void {
    this.floating.hide({ restoreFocus: focusTrigger });
  }

  override syncFormValue(): void {
    this.formControl.setFormValue(this.value || null);
  }

  protected override validate(): void {
    const flags: ValidityStateFlags = {};
    const value = parseISODate(this.value) ? this.value : '';
    let message = '';

    if (this.required && !value) {
      flags.valueMissing = true;
      message =
        this.errorMessage || msg('Please choose a date.', { id: 'datePicker.valueMissing' });
    } else if (value && this.minDate && value < this.minDate) {
      flags.rangeUnderflow = true;
      message =
        this.errorMessage ||
        msg('Choose a date on or after the minimum.', { id: 'datePicker.rangeUnderflow' });
    } else if (value && this.maxDate && value > this.maxDate) {
      flags.rangeOverflow = true;
      message =
        this.errorMessage ||
        msg('Choose a date on or before the maximum.', { id: 'datePicker.rangeOverflow' });
    }

    if (this.invalid) {
      flags.customError = true;
      message = this.errorMessage || msg('Invalid date', { id: 'datePicker.invalid' });
    }

    this.lastValidationMessage = message;
    this.formControl.setValidity(
      flags,
      message,
      this.renderRoot.querySelector<HTMLButtonElement>('.trigger') ?? undefined,
    );
  }

  private renderCalendar() {
    return html`
      <lm-calendar
        part="calendar"
        class="calendar"
        .value=${this.draft.value}
        .min=${this.minDate}
        .max=${this.maxDate}
        .locale=${this.locale}
        .firstDayOfWeek=${this.firstDayOfWeek}
        @lm-change=${this.handleCalendarChange}
      ></lm-calendar>
    `;
  }

  private renderFooter() {
    return this.draft.isActive ? renderPickerFooter(this.handleCancel, this.handleDone) : nothing;
  }

  private renderSurfaceContent() {
    if (this.resolvedPresentation === 'sheet') {
      return html`
        <div
          part="sheet"
          class="sheet"
          id=${this.dialogId}
          role="dialog"
          aria-modal="true"
          aria-label=${this.ariaLabel || this.dialogLabel}
        >
          <div part="sheet-header" class="sheet-header">
            <span part="sheet-title" class="sheet-title">${this.dialogLabel}</span>
            <button
              part="close"
              class="close"
              type="button"
              aria-label=${msg('Close', { id: 'dialog.close' })}
              @click=${this.handleSheetClose}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          ${this.renderCalendar()} ${this.renderFooter()}
        </div>
      `;
    }

    return html`
      <div
        part="popover"
        class="popover"
        id=${this.dialogId}
        role="dialog"
        aria-label=${this.ariaLabel || this.dialogLabel}
      >
        ${this.renderCalendar()} ${this.renderFooter()}
      </div>
    `;
  }

  protected override renderControl() {
    return nothing;
  }

  protected render() {
    const invalid = this.field.invalid;
    const errorText = this.field.errorText;
    const helpVisible = this.field.helpVisible;
    const describedBy = this.field.describedBy;
    const display = this.displayValue;

    return html`
      <div part="field" class="field">
        <label part="label" class="label" id=${this.field.labelId} for=${this.triggerId}>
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
          aria-haspopup="dialog"
          aria-expanded=${this.open ? 'true' : 'false'}
          aria-controls=${this.dialogId}
          aria-label=${this.ariaLabel || nothing}
          aria-invalid=${invalid ? 'true' : nothing}
          aria-required=${this.required ? 'true' : nothing}
          aria-describedby=${describedBy || nothing}
          ?disabled=${this.isDisabled}
          @click=${this.handleTriggerClick}
          @keydown=${this.handleTriggerKeydown}
        >
          <span part="icon" class="icon">${CALENDAR_ICON}</span>
          <span part="value" class="value ${display ? '' : 'placeholder'}">
            ${display || this.placeholder || msg('Choose a date', { id: 'datePicker.placeholder' })}
          </span>
          <span class="chevron" aria-hidden="true"></span>
        </button>

        ${renderFloatingSurface(this.floating, { content: this.renderSurfaceContent() })}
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
        <div class="live lm-visually-hidden" role="status">${errorText}</div>
      </div>
    `;
  }
}

defineElement('lm-date-picker', LmDatePicker);

declare global {
  interface HTMLElementTagNameMap {
    'lm-date-picker': LmDatePicker;
  }
}
