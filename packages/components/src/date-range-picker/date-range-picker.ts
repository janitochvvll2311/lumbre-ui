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
import { datePickerStyles } from '../date-picker/date-picker.styles.js';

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

export type DateRangePickerSize = 'sm' | 'md' | 'lg';
export type DateRangePickerPresentation = 'auto' | 'popover' | 'sheet';

interface DraftRange {
  start: string;
  end: string;
}

/**
 * A form-associated date range picker with a localized two-click calendar.
 *
 * The first day selects the start, the second selects the end and closes the
 * overlay. Selecting an earlier day than the start swaps the endpoints. The
 * submitted values are always strict ISO dates (`YYYY-MM-DD`).
 *
 * @summary Form-associated date range picker with popover or sheet calendar.
 *
 * @customElement lm-date-range-picker
 *
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The label, trigger and help wrapper.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part trigger - The trigger button.
 * @part icon - The calendar icon.
 * @part value - The selected range or placeholder.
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
 * @fires lm-change - Emitted when a complete range is chosen. `detail` has `start` and `end`.
 * @fires lm-open - Emitted when the calendar opens. `detail.presentation` is effective.
 * @fires lm-close - Emitted when the calendar closes. `detail.presentation` is effective.
 */
export class LmDateRangePicker extends LumbreFormControl {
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
    start: { type: String },
    end: { type: String },
    startName: { attribute: 'start-name', type: String },
    endName: { attribute: 'end-name', type: String },
  };

  /** Control size. */
  declare size: DateRangePickerSize;
  /** Presentation request: auto, popover or sheet. */
  declare presentation: DateRangePickerPresentation;
  /** Confirmation policy: auto, always or never. */
  declare confirmation: PickerConfirmation;
  /** Text shown when no range is selected. */
  declare placeholder: string;
  /** Whether the calendar is open. */
  declare open: boolean;
  /** Minimum selectable ISO date. */
  declare min: string;
  /** Maximum selectable ISO date. */
  declare max: string;
  /** BCP 47 locale override for the displayed dates and calendar. */
  declare locale: string;
  /** First day of the week: 0 = Sunday … 6 = Saturday. */
  declare firstDayOfWeek: number | undefined;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;
  /** Start of the selected range. */
  declare start: string;
  /** End of the selected range. */
  declare end: string;
  /** Form field name for the start date. Defaults to `${name}-start`. */
  declare startName: string;
  /** Form field name for the end date. Defaults to `${name}-end`. */
  declare endName: string;

  private readonly dialogId = createId('lm-date-range-picker');
  private readonly formControlOptions: FormControlControllerOptions;
  private valueInitialised = false;
  private lastValidationMessage = '';
  private draftStart = '';
  private draftEnd = '';
  private defaultStart = '';
  private defaultEnd = '';
  private readonly floating = new FloatingController(this, {
    presentation: 'auto',
    placement: 'bottom-start',
    offset: 6,
    focusOnOpen: false,
    restoreFocus: true,
    onOpen: () => {
      this.rangeDraft.open();
      this.draftStart = this.rangeDraft.value.start;
      this.draftEnd = this.rangeDraft.value.end;
      if (!this.open) this.open = true;
      this.emit('lm-open', { presentation: this.resolvedPresentation });
      void this.updateComplete.then(() => this.calendar?.focus());
    },
    onClose: () => {
      this.rangeDraft.cancel();
      this.draftStart = this.rangeDraft.value.start;
      this.draftEnd = this.rangeDraft.value.end;
      if (this.open) this.open = false;
      this.emit('lm-close', { presentation: this.resolvedPresentation });
      this.requestUpdate();
    },
    onPresentationChange: () => {
      if (this.open) void this.updateComplete.then(() => this.calendar?.focus());
    },
  });

  private readonly rangeDraft = new ConfirmationDraft<DraftRange>({
    mode: () => this.confirmation,
    presentation: () => this.resolvedPresentation,
    read: () => ({ start: this.start, end: this.end }),
    write: (value, emitChange) => {
      const changed = value.start !== this.start || value.end !== this.end;
      this.start = value.start;
      this.end = value.end;
      this.value = value.start && value.end ? `${value.start}/${value.end}` : '';
      this.syncFormValue();
      this.validate();
      if (emitChange && changed) this.emit('lm-change', { ...value });
      this.requestUpdate();
    },
    equals: (a, b) => a.start === b.start && a.end === b.end,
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
    this.start = '';
    this.end = '';
    this.startName = '';
    this.endName = '';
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
    return this.rangeDraft.requiresConfirmation;
  }

  private get triggerId(): string {
    return `${this.field.id}-trigger`;
  }

  private get calendar(): LmCalendar | null {
    return this.renderRoot?.querySelector<LmCalendar>('lm-calendar') ?? null;
  }

  private get dialogLabel(): string {
    return msg('Choose date range', { id: 'dateRangePicker.dialogLabel' });
  }

  private get resolvedLocale(): string {
    return this.locale || getLocale();
  }

  private get startFieldName(): string {
    return this.startName || (this.name ? `${this.name}-start` : '');
  }

  private get endFieldName(): string {
    return this.endName || (this.name ? `${this.name}-end` : '');
  }

  private get minDate(): string {
    return parseISODate(this.min) ? this.min : '';
  }

  private get maxDate(): string {
    return parseISODate(this.max) ? this.max : '';
  }

  private get displayValue(): string {
    const format = (value: string): string => {
      const date = parseISODate(value);
      if (!date) return '';
      try {
        return new Intl.DateTimeFormat(this.resolvedLocale, {
          dateStyle: 'medium',
          timeZone: 'UTC',
        }).format(date);
      } catch {
        return value;
      }
    };

    const start = format(this.start);
    const end = format(this.end);
    if (start && end) return `${start} – ${end}`;
    return start || end;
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
    this.rangeDraft.reset();
    super.formResetCallback();
    this.start = this.defaultStart;
    this.end = this.defaultEnd;
    this.draftStart = this.defaultStart;
    this.draftEnd = this.defaultEnd;
    this.syncFormValue();
    this.validate();
    this.close();
    this.requestUpdate();
  }

  override formStateRestoreCallback(state: string | File | FormData | null): void {
    this.rangeDraft.reset();
    super.formStateRestoreCallback(state);
    if (typeof state === 'string') {
      const [start, end] = state.split('/');
      this.start = start && parseISODate(start) ? start : '';
      this.end = end && parseISODate(end) ? end : '';
      this.syncFormValue();
      this.validate();
    }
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
    const startInvalid = changed.has('start') && this.start && !parseISODate(this.start);
    const endInvalid = changed.has('end') && this.end && !parseISODate(this.end);
    if (startInvalid) this.start = '';
    if (endInvalid) this.end = '';
    if (startInvalid || endInvalid) return;

    if (changed.has('start') || changed.has('end')) {
      const serialized = this.start && this.end ? `${this.start}/${this.end}` : '';
      if (this.value !== serialized) this.value = serialized;
      this.syncFormValue();
      this.validate();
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

    const startAttribute = this.getAttribute('start');
    const endAttribute = this.getAttribute('end');
    if (startAttribute !== null) this.start = startAttribute;
    if (endAttribute !== null) this.end = endAttribute;
    if (this.start && !parseISODate(this.start)) this.start = '';
    if (this.end && !parseISODate(this.end)) this.end = '';

    this.defaultStart = this.start;
    this.defaultEnd = this.end;
    this.formControlOptions.defaultValue =
      this.start && this.end ? `${this.start}/${this.end}` : '';
    this.draftStart = this.start;
    this.draftEnd = this.end;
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

    if (!this.draftStart || this.draftEnd) {
      this.draftStart = value;
      this.draftEnd = '';
      this.requestUpdate();
      return;
    }

    const start = this.draftStart <= value ? this.draftStart : value;
    const end = this.draftStart <= value ? value : this.draftStart;
    this.draftStart = start;
    this.draftEnd = end;

    const confirming = this.rangeDraft.isActive;
    this.rangeDraft.update({ start, end });
    if (!confirming) this.close(true);
    this.requestUpdate();
  };

  private readonly handleDone = (): void => {
    this.rangeDraft.confirm();
    this.close(true);
  };

  private readonly handleCancel = (): void => {
    this.rangeDraft.cancel();
    this.draftStart = this.rangeDraft.value.start;
    this.draftEnd = this.rangeDraft.value.end;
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
    if (!event.relatedTarget && this.rangeDraft.isActive) return;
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
    if (!this.start || !this.end) {
      this.formControl.setFormValue(null);
      return;
    }

    const data = new FormData();
    if (this.startFieldName) data.append(this.startFieldName, this.start);
    if (this.endFieldName) data.append(this.endFieldName, this.end);
    this.formControl.setFormValue(data);
  }

  protected override validate(): void {
    const flags: ValidityStateFlags = {};
    const hasStart = parseISODate(this.start) !== null;
    const hasEnd = parseISODate(this.end) !== null;
    let message = '';

    if (this.required && (!hasStart || !hasEnd)) {
      flags.valueMissing = true;
      message =
        this.errorMessage ||
        msg('Please choose a start and end date.', { id: 'dateRangePicker.valueMissing' });
    } else if (hasStart && this.minDate && this.start < this.minDate) {
      flags.rangeUnderflow = true;
      message =
        this.errorMessage ||
        msg('Choose a date on or after the minimum.', { id: 'datePicker.rangeUnderflow' });
    } else if (hasEnd && this.maxDate && this.end > this.maxDate) {
      flags.rangeOverflow = true;
      message =
        this.errorMessage ||
        msg('Choose a date on or before the maximum.', { id: 'datePicker.rangeOverflow' });
    }

    if (this.invalid) {
      flags.customError = true;
      message = this.errorMessage || msg('Invalid date range', { id: 'dateRangePicker.invalid' });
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
        .value=${this.draftStart || this.start}
        .min=${this.minDate}
        .max=${this.maxDate}
        .locale=${this.locale}
        .firstDayOfWeek=${this.firstDayOfWeek}
        .rangeStart=${this.draftStart}
        .rangeEnd=${this.draftEnd}
        @lm-change=${this.handleCalendarChange}
      ></lm-calendar>
    `;
  }

  private renderFooter() {
    return this.rangeDraft.isActive
      ? renderPickerFooter(this.handleCancel, this.handleDone)
      : nothing;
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
            ${
              display ||
              this.placeholder ||
              msg('Choose a date range', { id: 'dateRangePicker.placeholder' })
            }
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

defineElement('lm-date-range-picker', LmDateRangePicker);

declare global {
  interface HTMLElementTagNameMap {
    'lm-date-range-picker': LmDateRangePicker;
  }
}
