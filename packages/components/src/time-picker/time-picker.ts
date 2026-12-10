import { html, nothing, type PropertyValues } from 'lit';
import {
  ConfirmationState,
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
import '../time-list/time-list.js';
import type { LmTimeList } from '../time-list/time-list.js';
import {
  normalizeTime,
  parseTime,
  resolveHourFormat,
  type HourFormat,
  type TimePrecision,
} from '../time-list/time-utils.js';
import { timePickerStyles } from './time-picker.styles.js';

export type TimePickerSize = 'sm' | 'md' | 'lg';
export type TimePickerPresentation = 'auto' | 'popover' | 'sheet';

const CLOCK_ICON = html`<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <circle cx="12" cy="12" r="9" />
  <path d="M12 7v5l3 2" />
</svg>`;

/**
 * A form-associated time picker with a localized step strip and adaptive overlay.
 *
 * The trigger shows the selected time as text and opens an `lm-time-list` in an
 * anchored popover or a bottom sheet. The submitted value is always a local time
 * (`HH:mm` or `HH:mm:ss`); the visible text follows the active locale and hour
 * format.
 *
 * @summary Form-associated time picker with popover or sheet step strip.
 *
 * @customElement lm-time-picker
 *
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The label, trigger and help wrapper.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part trigger - The trigger button.
 * @part icon - The clock icon.
 * @part value - The selected time or placeholder.
 * @part help-text - The help or error message.
 * @part surface - The floating surface.
 * @part popover - The anchored popover panel.
 * @part backdrop - The sheet backdrop.
 * @part sheet - The sheet panel.
 * @part sheet-header - The sheet title and close button row.
 * @part sheet-title - The sheet title.
 * @part close - The sheet close button.
 * @part list - The nested time list element.
 * @part footer - The confirmation row.
 * @part cancel - The cancel button.
 * @part done - The confirmation button.
 *
 * @cssprop --lm-time-picker-height - Trigger height.
 * @cssprop --lm-time-picker-bg - Trigger background.
 * @cssprop --lm-time-picker-fg - Text color.
 * @cssprop --lm-time-picker-border - Border color.
 *
 * @fires lm-change - Emitted when the selected time changes. `detail.value` is a local time.
 * @fires lm-open - Emitted when the picker opens. `detail.presentation` is effective.
 * @fires lm-close - Emitted when the picker closes. `detail.presentation` is effective.
 */
export class LmTimePicker extends LumbreFormControl {
  static styles = [formFieldStyles, floatingStyles, pickerFooterStyles, timePickerStyles];

  static properties = {
    ...LumbreFormControl.properties,
    size: { type: String, reflect: true },
    presentation: { type: String, reflect: true },
    confirmation: { type: String, reflect: true },
    placeholder: { type: String },
    open: { type: Boolean, reflect: true },
    min: { type: String },
    max: { type: String },
    step: { type: Number },
    precision: { type: String, reflect: true },
    hourFormat: { attribute: 'hour-format', type: String },
    locale: { type: String },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: TimePickerSize;
  /** Presentation request: auto, popover or sheet. */
  declare presentation: TimePickerPresentation;
  /** Confirmation policy: auto, always or never. */
  declare confirmation: PickerConfirmation;
  /** Text shown when no time is selected. */
  declare placeholder: string;
  /** Whether the picker is open. */
  declare open: boolean;
  /** Minimum selectable local time. */
  declare min: string;
  /** Maximum selectable local time. */
  declare max: string;
  /** Increment used to build the time strip. */
  declare step: number;
  /** Slot precision and labels. */
  declare precision: TimePrecision;
  /** Preferred hour format. `auto` follows the locale. */
  declare hourFormat: HourFormat;
  /** BCP 47 locale override for the displayed time and strip. */
  declare locale: string;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private readonly dialogId = createId('lm-time-picker');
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
      this.timeDraft.open();
      if (!this.open) this.open = true;
      this.emit('lm-open', { presentation: this.resolvedPresentation });
      void this.updateComplete.then(async () => {
        await this.timeList?.updateComplete;
        this.timeList?.focus();
      });
    },
    onClose: () => {
      this.timeDraft.cancel();
      if (this.open) this.open = false;
      this.emit('lm-close', { presentation: this.resolvedPresentation });
    },
    onPresentationChange: () => {
      if (this.open) {
        void this.updateComplete.then(async () => {
          await this.timeList?.updateComplete;
          this.timeList?.focus();
        });
      }
    },
  });

  private readonly timeDraft = new ConfirmationState<string>({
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
    this.step = 15;
    this.precision = 'minute';
    this.hourFormat = 'auto';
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
    return this.timeDraft.requiresConfirmation;
  }

  /** Effective 12 or 24-hour display format. */
  get resolvedHourFormat(): '12' | '24' {
    return resolveHourFormat(this.hourFormat, this.resolvedLocale);
  }

  private get triggerId(): string {
    return `${this.field.id}-trigger`;
  }

  private get timeList(): LmTimeList | null {
    return this.renderRoot?.querySelector<LmTimeList>('lm-time-list') ?? null;
  }

  private get dialogLabel(): string {
    return msg('Choose time', { id: 'timePicker.dialogLabel' });
  }

  private get resolvedLocale(): string {
    return this.locale || getLocale();
  }

  private get displayValue(): string {
    const parts = parseTime(this.value);
    if (!parts) return '';

    const date = new Date(Date.UTC(2000, 0, 1, parts.hours, parts.minutes, parts.seconds));
    try {
      return new Intl.DateTimeFormat(this.resolvedLocale, {
        hour: 'numeric',
        minute: this.precision === 'hour' ? undefined : '2-digit',
        second: this.precision === 'second' ? '2-digit' : undefined,
        hour12: this.resolvedHourFormat === '12',
        timeZone: 'UTC',
      }).format(date);
    } catch {
      return this.value;
    }
  }

  private get minTime(): string {
    return normalizeTime(this.min, 'second', 1);
  }

  private get maxTime(): string {
    return normalizeTime(this.max, 'second', 1);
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
    this.timeDraft.reset();
    super.formResetCallback();
    this.close();
    this.requestUpdate();
  }

  override formStateRestoreCallback(state: string | File | FormData | null): void {
    this.timeDraft.reset();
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
    if (changed.has('value') && this.value) {
      const normalized = normalizeTime(this.value, this.precision, this.step);
      if (!normalized) {
        this.value = '';
        this.syncFormValue();
        this.validate();
        return;
      }
      if (normalized !== this.value) {
        this.value = normalized;
        this.syncFormValue();
        this.validate();
        this.requestUpdate();
        return;
      }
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
    const initial = normalizeTime(attribute ?? this.value, this.precision, this.step);
    this.formControlOptions.defaultValue = initial;
    this.value = initial;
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

  private readonly handleListChange = (event: CustomEvent<{ value: string }>): void => {
    event.stopPropagation();
    const value = event.detail?.value ?? '';
    const normalized = normalizeTime(value, this.precision, this.step);
    if (!normalized) return;

    this.timeDraft.update(normalized);
    this.requestUpdate();
  };

  private readonly handleListConfirm = (): void => {
    this.timeDraft.confirm();
    this.close(true);
  };

  private readonly handleDone = (): void => {
    this.timeDraft.confirm();
    this.close(true);
  };

  private readonly handleCancel = (): void => {
    this.timeDraft.cancel();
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
    const next = event.relatedTarget;
    if (this.isInside(next)) return;

    queueMicrotask(() => {
      if (!this.open) return;
      if (this.matches(':focus-within') || document.activeElement === this) return;
      if (document.activeElement && this.isInside(document.activeElement)) return;
      if (!next && this.timeDraft.isActive) return;
      this.floating.hide({ restoreFocus: false });
    });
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
    const value = normalizeTime(this.value, this.precision, this.step);
    let message = '';

    if (this.required && !value) {
      flags.valueMissing = true;
      message =
        this.errorMessage || msg('Please choose a time.', { id: 'timePicker.valueMissing' });
    } else if (value && this.minTime && value < this.minTime) {
      flags.rangeUnderflow = true;
      message =
        this.errorMessage ||
        msg('Choose a time on or after the minimum.', { id: 'timePicker.rangeUnderflow' });
    } else if (value && this.maxTime && value > this.maxTime) {
      flags.rangeOverflow = true;
      message =
        this.errorMessage ||
        msg('Choose a time on or before the maximum.', { id: 'timePicker.rangeOverflow' });
    }

    if (this.invalid) {
      flags.customError = true;
      message = this.errorMessage || msg('Invalid time', { id: 'timePicker.invalid' });
    }

    this.lastValidationMessage = message;
    this.formControl.setValidity(
      flags,
      message,
      this.renderRoot.querySelector<HTMLButtonElement>('.trigger') ?? undefined,
    );
  }

  private renderList() {
    return html`
      <lm-time-list
        part="list"
        class="list"
        .value=${this.timeDraft.value}
        .min=${this.minTime}
        .max=${this.maxTime}
        .step=${this.step}
        .precision=${this.precision}
        .hourFormat=${this.hourFormat}
        .locale=${this.locale}
        .label=${this.ariaLabel}
        @lm-change=${this.handleListChange}
        @lm-confirm=${this.handleListConfirm}
      ></lm-time-list>
    `;
  }

  private renderFooter() {
    return this.timeDraft.isActive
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
          ${this.renderList()} ${this.renderFooter()}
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
        ${this.renderList()} ${this.renderFooter()}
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
          <span part="icon" class="icon">${CLOCK_ICON}</span>
          <span part="value" class="value ${display ? '' : 'placeholder'}">
            ${display || this.placeholder || msg('Choose a time', { id: 'timePicker.placeholder' })}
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

defineElement('lm-time-picker', LmTimePicker);

declare global {
  interface HTMLElementTagNameMap {
    'lm-time-picker': LmTimePicker;
  }
}
