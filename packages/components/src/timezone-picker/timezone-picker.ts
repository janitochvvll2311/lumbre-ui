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
import '../timezone-list/timezone-list.js';
import type { LmTimeZoneList } from '../timezone-list/timezone-list.js';
import {
  formatTimeZoneLabel,
  formatTimeZoneOffset,
  isValidTimeZone,
  type TimeZoneLabelFormat,
} from '../timezone-list/timezone-utils.js';
import { timezonePickerStyles } from './timezone-picker.styles.js';

export type TimeZonePickerSize = 'sm' | 'md' | 'lg';
export type TimeZonePickerPresentation = 'auto' | 'popover' | 'sheet';

const GLOBE_ICON = html`<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <circle cx="12" cy="12" r="9" />
  <path d="M3 12h18" />
  <path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18" />
</svg>`;

/**
 * A form-associated IANA time zone picker with keyboard typeahead.
 *
 * The trigger shows the localized zone and its offset at `offset-at`. The
 * popover or sheet contains `lm-timezone-list`, which searches by typing
 * without a search field. The submitted value is the IANA identifier
 * (`Europe/Madrid`).
 *
 * @summary Form-associated time zone picker with typeahead list.
 *
 * @customElement lm-timezone-picker
 *
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The label, trigger and help wrapper.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part trigger - The trigger button.
 * @part icon - The globe icon.
 * @part value - The selected zone or placeholder.
 * @part help-text - The help or error message.
 * @part surface - The floating surface.
 * @part popover - The anchored popover panel.
 * @part backdrop - The sheet backdrop.
 * @part sheet - The sheet panel.
 * @part sheet-header - The sheet title and close button row.
 * @part sheet-title - The sheet title.
 * @part close - The sheet close button.
 * @part list - The nested time zone list.
 * @part footer - The confirmation row when required.
 * @part cancel - The cancel button.
 * @part done - The confirmation button.
 *
 * @cssprop --lm-timezonepicker-height - Trigger height.
 * @cssprop --lm-timezonepicker-bg - Trigger background.
 * @cssprop --lm-timezonepicker-fg - Text color.
 * @cssprop --lm-timezonepicker-border - Border color.
 *
 * @fires lm-change - Emitted when the selected zone changes. `detail.value` is an IANA identifier.
 * @fires lm-open - Emitted when the picker opens. `detail.presentation` is effective.
 * @fires lm-close - Emitted when the picker closes. `detail.presentation` is effective.
 */
export class LmTimeZonePicker extends LumbreFormControl {
  static styles = [formFieldStyles, floatingStyles, pickerFooterStyles, timezonePickerStyles];

  static properties = {
    ...LumbreFormControl.properties,
    size: { type: String, reflect: true },
    presentation: { type: String, reflect: true },
    confirmation: { type: String, reflect: true },
    placeholder: { type: String },
    open: { type: Boolean, reflect: true },
    zones: { type: Array },
    offsetAt: { attribute: 'offset-at', type: String },
    showOffset: { attribute: 'show-offset', type: Boolean },
    labelFormat: { attribute: 'label-format', type: String },
    locale: { type: String },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: TimeZonePickerSize;
  /** Presentation request: auto, popover or sheet. */
  declare presentation: TimeZonePickerPresentation;
  /** Confirmation policy: auto, always or never. */
  declare confirmation: PickerConfirmation;
  /** Text shown when no zone is selected. */
  declare placeholder: string;
  /** Whether the picker is open. */
  declare open: boolean;
  /** Optional allowlist, kept in the provided order. */
  declare zones: string[];
  /** Instant used to calculate offsets and DST. */
  declare offsetAt: string;
  /** Shows the offset in the trigger and options. */
  declare showOffset: boolean;
  /** Zone label format. */
  declare labelFormat: TimeZoneLabelFormat;
  /** BCP 47 locale override. */
  declare locale: string;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private readonly dialogId = createId('lm-timezone-picker');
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
      this.zoneDraft.open();
      if (!this.open) this.open = true;
      this.emit('lm-open', { presentation: this.resolvedPresentation });
      void this.updateComplete.then(async () => {
        await this.list?.updateComplete;
        this.list?.focus();
      });
    },
    onClose: () => {
      this.zoneDraft.cancel();
      if (this.open) this.open = false;
      this.emit('lm-close', { presentation: this.resolvedPresentation });
    },
    onPresentationChange: () => {
      if (this.open) {
        void this.updateComplete.then(async () => {
          await this.list?.updateComplete;
          this.list?.focus();
        });
      }
    },
  });

  private readonly zoneDraft = new ConfirmationDraft<string>({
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
    this.zones = [];
    this.offsetAt = '';
    this.showOffset = true;
    this.labelFormat = 'full';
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
    return this.zoneDraft.requiresConfirmation;
  }

  private get triggerId(): string {
    return `${this.field.id}-trigger`;
  }

  private get list(): LmTimeZoneList | null {
    return this.renderRoot?.querySelector<LmTimeZoneList>('lm-timezone-list') ?? null;
  }

  private get dialogLabel(): string {
    return msg('Choose time zone', { id: 'timezonePicker.dialogLabel' });
  }

  private get resolvedLocale(): string {
    return this.locale || getLocale();
  }

  private get displayValue(): string {
    if (!isValidTimeZone(this.value)) return '';
    const label = formatTimeZoneLabel(this.value, this.labelFormat);
    if (!this.showOffset) return label;
    const offset = formatTimeZoneOffset(this.value, this.offsetAt, this.resolvedLocale);
    return offset ? `${label} (${offset})` : label;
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
    this.zoneDraft.reset();
    super.formResetCallback();
    this.close();
    this.requestUpdate();
  }

  override formStateRestoreCallback(state: string | File | FormData | null): void {
    this.zoneDraft.reset();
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
    if (changed.has('value') && this.value && !isValidTimeZone(this.value)) {
      this.value = '';
      this.syncFormValue();
      this.validate();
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
    const initial = attribute ?? this.value;
    this.formControlOptions.defaultValue = isValidTimeZone(initial) ? initial : '';
    this.value = this.formControlOptions.defaultValue;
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
    if (!isValidTimeZone(value)) return;

    const confirming = this.zoneDraft.isActive;
    this.zoneDraft.update(value);
    if (!confirming) this.close(true);
    this.requestUpdate();
  };

  private readonly handleDone = (): void => {
    this.zoneDraft.confirm();
    this.close(true);
  };

  private readonly handleCancel = (): void => {
    this.zoneDraft.cancel();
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
      if (!next && this.zoneDraft.isActive) return;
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
    const value = isValidTimeZone(this.value) ? this.value : '';
    let message = '';

    if (this.required && !value) {
      flags.valueMissing = true;
      message =
        this.errorMessage ||
        msg('Please choose a time zone.', { id: 'timezonePicker.valueMissing' });
    } else if (this.invalid) {
      flags.customError = true;
      message = this.errorMessage || msg('Invalid time zone', { id: 'timezonePicker.invalid' });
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
      <lm-timezone-list
        part="list"
        class="list"
        .value=${this.zoneDraft.value}
        .zones=${this.zones}
        .locale=${this.locale}
        .offsetAt=${this.offsetAt}
        .showOffset=${this.showOffset}
        .labelFormat=${this.labelFormat}
        .label=${this.ariaLabel || this.label}
        @lm-change=${this.handleListChange}
      ></lm-timezone-list>
    `;
  }

  private renderFooter() {
    return this.zoneDraft.isActive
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
          <span part="icon" class="icon">${GLOBE_ICON}</span>
          <span part="value" class="value ${display ? '' : 'placeholder'}">
            ${display || this.placeholder || msg('Choose a time zone', { id: 'timezonePicker.placeholder' })}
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

defineElement('lm-timezone-picker', LmTimeZonePicker);

declare global {
  interface HTMLElementTagNameMap {
    'lm-timezone-picker': LmTimeZonePicker;
  }
}
