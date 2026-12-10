import { html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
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
import '../color-swatch/color-swatch.js';
import {
  formatColor,
  hsvToRgb,
  normalizeColor,
  parseColor,
  rgbToHsv,
  toHex,
  type ColorFormat,
  type RGB,
} from '../color-swatch/color-utils.js';
import { colorPickerStyles } from './color-picker.styles.js';

export type ColorPickerSize = 'sm' | 'md' | 'lg';
export type ColorPickerPresentation = 'auto' | 'popover' | 'sheet';

const EYEDROPPER_ICON = html`<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d="m2 22 1-1h3l9-9" />
  <path d="M3 21v-3l9-9" />
  <path
    d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"
  />
</svg>`;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * A form-associated color picker with a saturation/brightness area, hue and
 * optional alpha controls, presets and a textual value.
 *
 * The submitted value is always a canonical hex string. The visible text can
 * follow `format` (`hex`, `rgb` or `hsl`) and the active locale.
 *
 * @summary Form-associated color picker with popover or sheet controls.
 *
 * @customElement lm-color-picker
 *
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The label, trigger and help wrapper.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part trigger - The trigger button.
 * @part swatch - The trigger color swatch.
 * @part value - The selected color or placeholder.
 * @part help-text - The help or error message.
 * @part surface - The floating surface.
 * @part popover - The anchored popover panel.
 * @part backdrop - The sheet backdrop.
 * @part sheet - The sheet panel.
 * @part sheet-header - The sheet title and close button row.
 * @part sheet-title - The sheet title.
 * @part close - The sheet close button.
 * @part body - The controls wrapper.
 * @part area - The saturation and brightness area.
 * @part thumb - The area thumb.
 * @part hue - The hue slider.
 * @part alpha - The alpha slider.
 * @part value-input - The textual color input.
 * @part presets - The preset list.
 * @part preset - A preset button.
 * @part footer - The confirmation row.
 * @part cancel - The cancel button.
 * @part done - The confirmation button.
 *
 * @cssprop --lm-colorpicker-height - Trigger height.
 * @cssprop --lm-colorpicker-bg - Trigger background.
 * @cssprop --lm-colorpicker-fg - Text color.
 * @cssprop --lm-colorpicker-border - Border color.
 * @cssprop --lm-colorpicker-area-block - Saturation/brightness area height.
 *
 * @fires lm-change - Emitted when the selected color changes. `detail.value` is a hex string.
 * @fires lm-open - Emitted when the picker opens. `detail.presentation` is effective.
 * @fires lm-close - Emitted when the picker closes. `detail.presentation` is effective.
 */
export class LmColorPicker extends LumbreFormControl {
  static styles = [formFieldStyles, floatingStyles, pickerFooterStyles, colorPickerStyles];

  static properties = {
    ...LumbreFormControl.properties,
    size: { type: String, reflect: true },
    presentation: { type: String, reflect: true },
    confirmation: { type: String, reflect: true },
    placeholder: { type: String },
    open: { type: Boolean, reflect: true },
    alpha: { type: Boolean, reflect: true },
    format: { type: String, reflect: true },
    presets: { type: Array },
    locale: { type: String },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Control size. */
  declare size: ColorPickerSize;
  /** Presentation request: auto, popover or sheet. */
  declare presentation: ColorPickerPresentation;
  /** Confirmation policy: auto, always or never. */
  declare confirmation: PickerConfirmation;
  /** Text shown when no color is selected. */
  declare placeholder: string;
  /** Whether the picker is open. */
  declare open: boolean;
  /** Enables the alpha channel and slider. */
  declare alpha: boolean;
  /** Visible and editable textual syntax. */
  declare format: ColorFormat;
  /** Suggested colors shown as swatches. */
  declare presets: string[];
  /** BCP 47 locale override for percentage and number formatting. */
  declare locale: string;
  /** Accessible name when no visible label is rendered. */
  declare ariaLabel: string;

  private readonly dialogId = createId('lm-color-picker');
  private readonly formControlOptions: FormControlControllerOptions;
  private valueInitialised = false;
  private inputInvalid = false;
  private lastValidationMessage = '';
  private supportsEyeDropper = false;

  private readonly floating = new FloatingController(this, {
    presentation: 'auto',
    placement: 'bottom-start',
    offset: 6,
    focusOnOpen: false,
    restoreFocus: true,
    onOpen: () => {
      this.colorDraft.open();
      if (!this.open) this.open = true;
      this.emit('lm-open', { presentation: this.resolvedPresentation });
      void this.updateComplete.then(() => {
        this.renderRoot.querySelector<HTMLElement>('.area')?.focus();
      });
    },
    onClose: () => {
      this.colorDraft.cancel();
      if (this.open) this.open = false;
      this.emit('lm-close', { presentation: this.resolvedPresentation });
    },
    onPresentationChange: () => {
      if (this.open) {
        void this.updateComplete.then(() => {
          this.renderRoot.querySelector<HTMLElement>('.area')?.focus();
        });
      }
    },
  });

  private readonly colorDraft = new ConfirmationDraft<string>({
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
    this.alpha = false;
    this.format = 'hex';
    this.presets = [];
    this.locale = '';
    this.ariaLabel = '';
    enableLocaleUpdates(this, () => this.validate());
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.supportsEyeDropper =
      typeof window !== 'undefined' &&
      'EyeDropper' in (window as unknown as object) &&
      window.isSecureContext &&
      (window.matchMedia?.('(pointer: fine)').matches ?? false);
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
    return this.colorDraft.requiresConfirmation;
  }

  private get triggerId(): string {
    return `${this.field.id}-trigger`;
  }

  private get resolvedLocale(): string {
    return this.locale || getLocale();
  }

  private get dialogLabel(): string {
    return msg('Choose color', { id: 'colorPicker.dialogLabel' });
  }

  private get currentColor(): RGB {
    return (
      parseColor(this.colorDraft.value) ?? {
        r: 0,
        g: 0,
        b: 0,
        a: this.alpha ? 0 : 1,
      }
    );
  }

  private get currentHsv() {
    return rgbToHsv(this.currentColor);
  }

  private get displayText(): string {
    if (!this.colorDraft.value) return '';
    const color = this.currentColor;
    return this.format === 'hex'
      ? toHex({ ...color, a: this.alpha ? color.a : 1 }, this.alpha)
      : formatColor(color, this.format);
  }

  private get areaValueText(): string {
    const hsv = this.currentHsv;
    return `${msg('Saturation', { id: 'colorPicker.saturation' })} ${this.formatPercent(
      Math.round(hsv.s * 100),
    )}, ${msg('Brightness', { id: 'colorPicker.brightness' })} ${this.formatPercent(
      Math.round(hsv.v * 100),
    )}`;
  }

  private get areaStyle(): string {
    const hsv = this.currentHsv;
    return `--lm-colorpicker-area-hue: ${Math.round(hsv.h)}; --lm-colorpicker-area-s: ${Math.round(
      hsv.s * 100,
    )}%; --lm-colorpicker-area-v: ${Math.round(hsv.v * 100)}%;`;
  }

  private formatPercent(value: number): string {
    try {
      return new Intl.NumberFormat(this.resolvedLocale, {
        style: 'percent',
        maximumFractionDigits: 0,
      }).format(value / 100);
    } catch {
      return `${value}%`;
    }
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
    this.colorDraft.reset();
    super.formResetCallback();
    this.inputInvalid = false;
    this.close();
    this.requestUpdate();
  }

  override formStateRestoreCallback(state: string | File | FormData | null): void {
    this.colorDraft.reset();
    super.formStateRestoreCallback(state);
    this.inputInvalid = false;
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
    if (changed.has('value') || changed.has('alpha')) {
      if (this.value) {
        const normalized = normalizeColor(this.value, this.alpha);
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
    const initial = normalizeColor(attribute ?? this.value, this.alpha);
    this.formControlOptions.defaultValue = initial;
    this.value = initial;
    this.syncFormValue();
    this.validate();
  }

  private triggerElement(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('.trigger');
  }

  private applyColor(color: RGB): void {
    const normalized = toHex({ ...color, a: this.alpha ? color.a : 1 }, this.alpha);
    this.inputInvalid = false;
    this.colorDraft.update(normalized);
    this.requestUpdate();
  }

  private applyHsv(patch: Partial<{ h: number; s: number; v: number; a: number }>): void {
    const hsv = { ...this.currentHsv, ...patch };
    this.applyColor(hsvToRgb(hsv));
  }

  private commitText(text: string): void {
    const parsed = parseColor(text);
    if (!parsed) {
      this.inputInvalid = Boolean(text.trim());
      this.validate();
      this.requestUpdate();
      return;
    }
    this.applyColor(parsed);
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

  private readonly handleAreaPointerDown = (event: PointerEvent): void => {
    const area = event.currentTarget as HTMLElement;
    area.setPointerCapture?.(event.pointerId);
    this.updateAreaFromPointer(event, area);
  };

  private readonly handleAreaPointerMove = (event: PointerEvent): void => {
    const area = event.currentTarget as HTMLElement;
    if (!area.hasPointerCapture?.(event.pointerId)) return;
    this.updateAreaFromPointer(event, area);
  };

  private readonly handleAreaPointerUp = (event: PointerEvent): void => {
    const area = event.currentTarget as HTMLElement;
    area.releasePointerCapture?.(event.pointerId);
  };

  private updateAreaFromPointer(event: PointerEvent, area: HTMLElement): void {
    const rect = area.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const s = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const v = 1 - clamp((event.clientY - rect.top) / rect.height, 0, 1);
    this.applyHsv({ s, v });
  }

  private readonly handleAreaKeydown = (event: KeyboardEvent): void => {
    const hsv = this.currentHsv;
    const step = event.shiftKey ? 0.1 : 0.02;
    let s = hsv.s;
    let v = hsv.v;

    switch (event.key) {
      case 'ArrowLeft':
        s = clamp(s - step, 0, 1);
        break;
      case 'ArrowRight':
        s = clamp(s + step, 0, 1);
        break;
      case 'ArrowDown':
        v = clamp(v - step, 0, 1);
        break;
      case 'ArrowUp':
        v = clamp(v + step, 0, 1);
        break;
      case 'Home':
        s = 0;
        break;
      case 'End':
        s = 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    this.applyHsv({ s, v });
  };

  private readonly handleHueInput = (event: Event): void => {
    const value = Number((event.target as HTMLInputElement).value);
    this.applyHsv({ h: value });
  };

  private readonly handleAlphaInput = (event: Event): void => {
    const value = Number((event.target as HTMLInputElement).value);
    this.applyColor({ ...this.currentColor, a: value / 100 });
  };

  private readonly handleTextChange = (event: Event): void => {
    this.commitText((event.target as HTMLInputElement).value);
  };

  private readonly handleTextKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    this.commitText((event.target as HTMLInputElement).value);
    this.handleDone();
  };

  private readonly handlePresetClick = (preset: string): void => {
    this.commitText(preset);
  };

  private readonly handleEyedropper = async (): Promise<void> => {
    const EyeDropper = (
      window as unknown as {
        EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
      }
    ).EyeDropper;
    if (!EyeDropper) return;

    try {
      const result = await new EyeDropper().open();
      const parsed = parseColor(result.sRGBHex);
      if (parsed) this.applyColor({ ...parsed, a: this.currentColor.a });
    } catch {
      // The user cancelled the eyedropper.
    }
  };

  private readonly handleSheetClose = (): void => {
    this.handleCancel();
  };

  private readonly handleDone = (): void => {
    this.colorDraft.confirm();
    this.close(true);
  };

  private readonly handleCancel = (): void => {
    this.colorDraft.cancel();
    this.close(true);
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
      if (!next && this.colorDraft.isActive) return;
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
    const value = normalizeColor(this.value, this.alpha);
    let message = '';

    if (this.required && !value) {
      flags.valueMissing = true;
      message =
        this.errorMessage || msg('Please choose a color.', { id: 'colorPicker.valueMissing' });
    }

    if (this.inputInvalid) {
      flags.customError = true;
      message =
        this.errorMessage || msg('Enter a valid color.', { id: 'colorPicker.invalidInput' });
    } else if (this.invalid) {
      flags.customError = true;
      message = this.errorMessage || msg('Invalid color', { id: 'colorPicker.invalid' });
    }

    this.lastValidationMessage = message;
    this.formControl.setValidity(
      flags,
      message,
      this.renderRoot.querySelector<HTMLButtonElement>('.trigger') ?? undefined,
    );
  }

  private renderPresets() {
    const presets = this.presets.filter((preset) => parseColor(preset));
    if (presets.length === 0) return nothing;
    const selected = normalizeColor(this.value, this.alpha);

    return html`
      <div
        part="presets"
        class="presets"
        role="group"
        aria-label=${msg('Presets', { id: 'colorPicker.presets' })}
      >
        ${repeat(
          presets,
          (preset) => preset,
          (preset) => {
            const normalized = normalizeColor(preset, this.alpha);
            return html`
              <button
                part="preset"
                class="preset"
                type="button"
                aria-label=${preset}
                aria-pressed=${normalized === selected ? 'true' : 'false'}
                @click=${() => this.handlePresetClick(preset)}
              >
                <lm-color-swatch
                  .color=${preset}
                  .selected=${normalized === selected}
                  size="sm"
                ></lm-color-swatch>
              </button>
            `;
          },
        )}
      </div>
    `;
  }

  private renderBody() {
    const color = this.currentColor;
    const hsv = this.currentHsv;
    const activeColor = toHex({ ...color, a: this.alpha ? color.a : 1 }, this.alpha);

    return html`
      <div part="body" class="body">
        <div
          part="area"
          class="area"
          role="slider"
          tabindex="0"
          aria-label=${msg('Saturation and brightness', {
            id: 'colorPicker.areaLabel',
          })}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow=${Math.round(hsv.s * 100)}
          aria-valuetext=${this.areaValueText}
          style=${this.areaStyle}
          @pointerdown=${this.handleAreaPointerDown}
          @pointermove=${this.handleAreaPointerMove}
          @pointerup=${this.handleAreaPointerUp}
          @pointercancel=${this.handleAreaPointerUp}
          @keydown=${this.handleAreaKeydown}
        >
          <span
            part="thumb"
            class="thumb"
            style=${`inset-inline-start: ${hsv.s * 100}%; inset-block-start: ${
              (1 - hsv.v) * 100
            }%; background: ${activeColor};`}
          ></span>
        </div>

        <label class="slider-row">
          <span class="slider-label">${msg('Hue', { id: 'colorPicker.hue' })}</span>
          <input
            part="hue"
            class="hue"
            type="range"
            min="0"
            max="360"
            step="1"
            .value=${String(Math.round(hsv.h))}
            aria-label=${msg('Hue', { id: 'colorPicker.hue' })}
            @input=${this.handleHueInput}
          />
        </label>

        ${
          this.alpha
            ? html`
                <label class="slider-row">
                  <span class="slider-label">${msg('Alpha', { id: 'colorPicker.alpha' })}</span>
                  <input
                    part="alpha"
                    class="alpha"
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    .value=${String(Math.round(color.a * 100))}
                    style=${`--lm-colorpicker-alpha-color: ${activeColor};`}
                    aria-label=${msg('Alpha', { id: 'colorPicker.alpha' })}
                    @input=${this.handleAlphaInput}
                  />
                </label>
              `
            : nothing
        }

        <div class="value-row">
          <input
            part="value-input"
            class="value-input"
            type="text"
            spellcheck="false"
            autocomplete="off"
            .value=${this.displayText}
            aria-label=${msg('Color value', { id: 'colorPicker.valueLabel' })}
            aria-invalid=${this.inputInvalid ? 'true' : nothing}
            @change=${this.handleTextChange}
            @keydown=${this.handleTextKeydown}
          />
          ${
            this.supportsEyeDropper
              ? html`
                  <button
                    part="eyedropper"
                    class="icon-button"
                    type="button"
                    aria-label=${msg('Pick a color from the screen', {
                      id: 'colorPicker.eyedropper',
                    })}
                    @click=${this.handleEyedropper}
                  >
                    ${EYEDROPPER_ICON}
                  </button>
                `
              : nothing
          }
        </div>

        ${this.renderPresets()}
      </div>
    `;
  }

  private renderFooter() {
    return this.colorDraft.isActive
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
          ${this.renderBody()} ${this.renderFooter()}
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
        ${this.renderBody()} ${this.renderFooter()}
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
    const display = this.displayText;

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
          <lm-color-swatch
            part="swatch"
            class="trigger-swatch"
            .color=${this.value || 'transparent'}
            size="sm"
          ></lm-color-swatch>
          <span part="value" class="value ${display ? '' : 'placeholder'}">
            ${display || this.placeholder || msg('Choose a color', { id: 'colorPicker.placeholder' })}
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

defineElement('lm-color-picker', LmColorPicker);

declare global {
  interface HTMLElementTagNameMap {
    'lm-color-picker': LmColorPicker;
  }
}
