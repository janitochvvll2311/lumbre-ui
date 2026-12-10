import { html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import {
  defineElement,
  formFieldStyles,
  LumbreFormControl,
  VirtualWindowWatcher,
} from '@lumbre-ui/core';
import { getLocale, msg } from '@lumbre-ui/core/i18n';
import {
  formatPhoneAsYouType,
  formatPhoneNumber,
  getPhoneCountries,
  getPhoneCountryCallingCode,
  getPhoneCountryName,
  isPhoneCountry,
  isPhoneNumber,
  parsePhoneNumber,
  type PhoneCountry,
} from '@lumbre-ui/core/phone';
import '../flag/flag.js';
import '../option/option.js';
import '../popover/popover.js';
import '../scrollbar/scrollbar.js';
import type { LmPopover } from '../popover/popover.js';
import { phoneInputStyles } from './phone-input.styles.js';

export type PhoneInputFormat = 'national' | 'international';
export type PhoneInputSize = 'sm' | 'md' | 'lg';

interface CountryOption {
  code: PhoneCountry;
  name: string;
  callingCode: string;
}

const COUNTRY_ROW_HEIGHT = 36;
const COUNTRY_WINDOW_SIZE = 18;

function searchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\s'’.-]/g, '');
}

function isDigit(char: string | undefined): boolean {
  return char !== undefined && char >= '0' && char <= '9';
}

function countDigits(text: string, end = text.length): number {
  let count = 0;
  const limit = Math.min(Math.max(0, end), text.length);
  for (let index = 0; index < limit; index += 1) {
    if (isDigit(text[index])) count += 1;
  }
  return count;
}

function caretForDigits(text: string, digits: number): number {
  if (digits <= 0) return text.length;
  let count = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (!isDigit(text[index])) continue;
    count += 1;
    if (count === digits) return index + 1;
  }
  return text.length;
}

/**
 * A form-associated international phone input with a country selector.
 *
 * The form value is canonical E.164. While editing, the input shows the text as
 * typed; on blur it normalizes and formats the number. The country selector
 * uses the same phone metadata as `lm-format-phone`.
 *
 * @summary Form-associated phone input with country selector and E.164 value.
 *
 * @customElement lm-phone-input
 *
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The label, control and help wrapper.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part control - The control frame.
 * @part country-popover - The popover that anchors the country list.
 * @part country - The country trigger button.
 * @part country-scroll - The themed scroller for the country list.
 * @part country-list - The virtualized country listbox.
 * @part flag - The selected country flag.
 * @part prefix - The selected calling code.
 * @part input - The native phone input.
 * @part help-text - The help or error message.
 *
 * @cssprop --lm-phone-input-height - Control height.
 * @cssprop --lm-phone-input-bg - Control background.
 * @cssprop --lm-phone-input-fg - Text color.
 * @cssprop --lm-phone-input-border - Border color.
 *
 * @fires lm-input - Emitted on every edit. `detail.text` is the visible text and `detail.value` the E.164 value.
 * @fires lm-change - Emitted on blur or Enter. `detail.value` is the canonical E.164 value.
 */
export class LmPhoneInput extends LumbreFormControl {
  static styles = [formFieldStyles, phoneInputStyles];

  static properties = {
    ...LumbreFormControl.properties,
    country: { type: String, reflect: true },
    format: { type: String, reflect: true },
    size: { type: String, reflect: true },
    placeholder: { type: String },
    autocomplete: { type: String },
    readonly: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Selected ISO 3166-1 alpha-2 country. */
  declare country: string;
  /** Display format after normalization. */
  declare format: PhoneInputFormat;
  /** Control size. */
  declare size: PhoneInputSize;
  /** Native input placeholder. */
  declare placeholder: string;
  /** Native autocomplete hint. */
  declare autocomplete: string;
  /** Prevents editing while keeping the value. */
  declare readonly: boolean;
  /** Accessible name for the phone input when no visible label is rendered. */
  declare ariaLabel: string;

  private draft = '';
  private skipValueSync = false;
  private pendingCaret: number | null = null;

  private countries: CountryOption[] = [];
  private countryLocale = '';
  private countryRowHeight = COUNTRY_ROW_HEIGHT;
  private activeCountryIndex = -1;
  private pendingCountryReveal = -1;
  private countryTypeahead = '';
  private countryTypeaheadTimer: number | undefined;

  private readonly countryWindow = new VirtualWindowWatcher({
    count: () => this.countries.length,
    rowHeight: () => this.countryRowHeight,
    windowSize: COUNTRY_WINDOW_SIZE,
    scrollElement: () => this.countryScrollViewport,
    onChange: () => this.handleCountryWindowChange(),
  });

  constructor() {
    super();
    this.country = '';
    this.format = 'national';
    this.size = 'md';
    this.placeholder = '';
    this.autocomplete = 'tel';
    this.readonly = false;
    this.ariaLabel = '';
  }

  private get input(): HTMLInputElement | null {
    return this.renderRoot?.querySelector('input');
  }

  private get countryPopover(): LmPopover | null {
    return this.renderRoot?.querySelector<LmPopover>('lm-popover');
  }

  private get countryScrollViewport(): HTMLElement | null {
    const scrollbar = this.renderRoot?.querySelector('lm-scrollbar.country-scroll');
    return scrollbar?.shadowRoot?.querySelector<HTMLElement>('[part~="viewport"]') ?? null;
  }

  private get selectedCountryIndex(): number {
    return this.countries.findIndex((country) => country.code === this.country);
  }

  private get resolvedActiveCountryIndex(): number {
    const index = this.activeCountryIndex;
    return index >= 0 && index < this.countries.length ? index : this.selectedCountryIndex;
  }

  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }

  override blur(): void {
    this.input?.blur();
  }

  select(): void {
    this.input?.select();
  }

  override disconnectedCallback(): void {
    window.clearTimeout(this.countryTypeaheadTimer);
    this.countryTypeaheadTimer = undefined;
    this.countryWindow.destroy();
    super.disconnectedCallback();
  }

  private displayValue(value: string): string {
    return formatPhoneNumber(value, {
      defaultCountry: this.country,
      format: this.format,
    });
  }

  private formatDraft(source: string): string {
    return (
      formatPhoneNumber(source, {
        defaultCountry: this.country,
        format: this.format,
      }) || source.trim()
    );
  }

  private buildCountries(locale: string): CountryOption[] {
    return getPhoneCountries().map((code) => ({
      code,
      name: getPhoneCountryName(code, locale) || code,
      callingCode: getPhoneCountryCallingCode(code),
    }));
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate?.(changed);

    const locale = getLocale();
    if (locale !== this.countryLocale) {
      this.countryLocale = locale;
      this.countries = this.buildCountries(locale);
      if (this.activeCountryIndex >= this.countries.length) this.activeCountryIndex = -1;
    }

    if (changed.has('value')) {
      if (this.skipValueSync) {
        this.skipValueSync = false;
      } else {
        const parsed = parsePhoneNumber(this.value);
        if (parsed?.country && !this.country) this.country = parsed.country;
        this.draft = this.displayValue(this.value) || this.value;
      }
    }

    if (changed.has('format') || changed.has('country')) {
      this.draft = this.formatDraft(this.value || this.draft);
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated?.(changed);

    if (this.pendingCaret !== null) {
      const input = this.input;
      if (input && this.draft) {
        input.value = this.draft;
        input.setSelectionRange(this.pendingCaret, this.pendingCaret);
      }
      this.pendingCaret = null;
    }

    this.countryWindow.refresh();

    const option = this.renderRoot?.querySelector<HTMLElement>('.country-option');
    const measured = option ? Math.round(option.getBoundingClientRect().height) : 0;
    if (measured > 0 && measured !== this.countryRowHeight) {
      this.countryRowHeight = measured;
      this.requestUpdate();
    }

    if (this.pendingCountryReveal >= 0) {
      const index = this.pendingCountryReveal;
      this.pendingCountryReveal = -1;
      queueMicrotask(() => {
        this.countryWindow.refresh();
        this.countryWindow.scrollToIndex(index);
      });
    }
  }

  protected override validate(): void {
    const candidate = this.draft.trim() || this.value;
    if (candidate && !isPhoneNumber(candidate, this.country)) {
      this.formControl.validate();
      this.formControl.setValidity(
        { customError: true },
        msg('Enter a valid phone number', { id: 'phoneInput.invalid' }),
      );
      return;
    }
    super.validate();
  }

  private readonly handleInput = (event: InputEvent): void => {
    const element = event.target as HTMLInputElement;
    const previous = this.draft;
    let raw = element.value;
    const caret = element.selectionStart ?? raw.length;
    let digitsBefore = countDigits(raw, caret);
    const inputType = event.inputType;

    if (raw.length < previous.length) {
      const digitCount = countDigits(raw);
      if (digitCount === countDigits(previous)) {
        // The browser removed a formatting character. Remove the adjacent
        // digit so backspace keeps deleting the number instead of only the
        // space or dash.
        if (inputType === 'deleteContentBackward') {
          let index = caret - 1;
          while (index >= 0 && !isDigit(raw[index])) index -= 1;
          if (index >= 0) {
            raw = raw.slice(0, index) + raw.slice(index + 1);
            digitsBefore = Math.max(0, digitsBefore - 1);
          }
        } else {
          let index = caret;
          while (index < raw.length && !isDigit(raw[index])) index += 1;
          if (index < raw.length) raw = raw.slice(0, index) + raw.slice(index + 1);
        }
      }
    }

    const formatted = formatPhoneAsYouType(raw, this.country);
    this.draft = formatted;
    element.value = formatted;
    const nextCaret = caretForDigits(formatted, digitsBefore);
    element.setSelectionRange(nextCaret, nextCaret);
    this.pendingCaret = nextCaret;

    const parsed = parsePhoneNumber(formatted, this.country);
    const nextValue = parsed?.isValid() ? parsed.number : '';
    if (parsed?.country && formatted.trim().startsWith('+') && parsed.country !== this.country) {
      this.country = parsed.country;
    }

    if (nextValue !== this.value) {
      this.skipValueSync = true;
      this.value = nextValue;
    }

    this.syncFormValue();
    this.validate();
    this.requestUpdate();
    this.emit('lm-input', { value: this.value, text: this.draft });
  };

  private readonly commit = (): void => {
    const parsed = parsePhoneNumber(this.draft, this.country);
    if (parsed?.isValid()) {
      this.value = parsed.number;
      this.draft = this.displayValue(parsed.number) || this.draft;
      if (parsed.country && parsed.country !== this.country) this.country = parsed.country;
    }

    this.markTouched();
    this.syncFormValue();
    this.validate();
    this.emit('lm-change', {
      value: this.value,
      valid: isPhoneNumber(this.value, this.country),
    });
  };

  private readonly handleBlur = (): void => {
    this.commit();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    this.commit();
    this.input?.blur();
  };

  private selectCountry(country: string): void {
    this.country = country;
    this.draft = this.formatDraft(this.value || this.draft);
    this.syncFormValue();
    this.validate();
    void this.countryPopover?.hide();
  }

  private readonly handleCountryOpen = (): void => {
    window.clearTimeout(this.countryTypeaheadTimer);
    this.countryTypeahead = '';
    this.activeCountryIndex = this.selectedCountryIndex;
    this.pendingCountryReveal = this.activeCountryIndex;
    this.countryWindow.alignTo(this.activeCountryIndex);
    this.requestUpdate();
  };

  private readonly handleCountryWindowChange = (): void => {
    const start = this.countryWindow.startIndex;
    const end = this.countryWindow.endIndex;
    if (this.activeCountryIndex < start || this.activeCountryIndex >= end) {
      this.activeCountryIndex = start;
    }
    this.requestUpdate();
  };

  private revealCountry(index: number): void {
    if (this.countries.length === 0) return;
    this.activeCountryIndex = Math.max(0, Math.min(index, this.countries.length - 1));
    this.countryWindow.alignTo(this.activeCountryIndex);
    this.requestUpdate();
    this.pendingCountryReveal = this.activeCountryIndex;
  }

  private readonly handleCountryFocus = (): void => {
    if (this.resolvedActiveCountryIndex >= 0 && this.activeCountryIndex < 0) {
      this.activeCountryIndex = this.resolvedActiveCountryIndex;
    }
    if (this.countryWindow.startIndex > this.resolvedActiveCountryIndex) {
      this.revealCountry(this.resolvedActiveCountryIndex);
    }
  };

  private isCountryTypeaheadKey(event: KeyboardEvent): boolean {
    return (
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      event.key.length === 1 &&
      event.key !== ' '
    );
  }

  private handleCountryTypeahead(character: string): void {
    const value = searchText(character);
    const total = this.countries.length;
    if (total === 0 || !value) return;

    window.clearTimeout(this.countryTypeaheadTimer);
    this.countryTypeahead = this.countryTypeahead.endsWith(value)
      ? value
      : this.countryTypeahead + value;
    this.countryTypeaheadTimer = window.setTimeout(() => {
      this.countryTypeahead = '';
    }, 500);

    const start = (Math.max(0, this.resolvedActiveCountryIndex) + 1) % total;
    for (let step = 0; step < total; step += 1) {
      const index = (start + step) % total;
      const country = this.countries[index];
      if (country && searchText(country.name).startsWith(this.countryTypeahead)) {
        this.revealCountry(index);
        return;
      }
    }
  }

  private readonly handleCountryKeydown = (event: KeyboardEvent): void => {
    const total = this.countries.length;
    if (total === 0) return;

    const current = this.resolvedActiveCountryIndex;

    if (event.key === 'Enter' || (event.key === ' ' && !this.countryTypeahead)) {
      const country = this.countries[current];
      if (!country) return;
      event.preventDefault();
      event.stopPropagation();
      this.selectCountry(country.code);
      return;
    }

    if (
      this.isCountryTypeaheadKey(event) ||
      (event.key === ' ' && this.countryTypeahead.length > 0)
    ) {
      event.preventDefault();
      this.handleCountryTypeahead(event.key);
      return;
    }

    let next: number;
    switch (event.key) {
      case 'ArrowDown':
        next = (current + 1) % total;
        break;
      case 'ArrowUp':
        next = (current - 1 + total) % total;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = total - 1;
        break;
      case 'PageDown':
        next = Math.min(total - 1, current + COUNTRY_WINDOW_SIZE);
        break;
      case 'PageUp':
        next = Math.max(0, current - COUNTRY_WINDOW_SIZE);
        break;
      default:
        return;
    }

    event.preventDefault();
    this.revealCountry(next);
  };

  private renderCountryOption(country: CountryOption, index: number, selected: string) {
    return html`
      <lm-option
        id=${`${this.field.id}-country-${country.code}`}
        class="country-option"
        role="option"
        tabindex="-1"
        value=${country.code}
        label=${`${country.name} +${country.callingCode}`}
        .selected=${country.code === selected}
        aria-selected=${country.code === selected ? 'true' : 'false'}
        data-index=${index}
        @click=${() => this.selectCountry(country.code)}
      >
        <lm-flag
          slot="media"
          class="country-option-flag"
          country=${country.code}
          size="sm"
          shape="circle"
        ></lm-flag>
        <span slot="label">${country.name}</span>
        <span slot="description">+${country.callingCode}</span>
      </lm-option>
    `;
  }

  protected override renderControl() {
    const country = isPhoneCountry(this.country) ? this.country : '';
    const callingCode = getPhoneCountryCallingCode(country);
    const start = this.countryWindow.startIndex;
    const end = this.countryWindow.endIndex;
    const visibleCountries = this.countries.slice(start, end);
    const activeIndex = this.resolvedActiveCountryIndex;
    const activeCountry = this.countries[activeIndex];

    return html`
      <div
        part="control"
        class="control ${this.field.invalid ? 'invalid' : ''} ${this.isDisabled ? 'disabled' : ''}"
      >
        <lm-popover
          part="country-popover"
          class="country-popover"
          trigger="click"
          ?disabled=${this.isDisabled || this.readonly}
          @lm-open=${this.handleCountryOpen}
        >
          <button
            slot="trigger"
            part="country"
            class="country-trigger"
            type="button"
            aria-label=${`${msg('Country', { id: 'phoneInput.country' })} ${callingCode ? `+${callingCode}` : '+'}`}
            ?disabled=${this.isDisabled || this.readonly}
          >
            ${
              country
                ? html`<lm-flag
                    part="flag"
                    class="flag"
                    country=${country}
                    size="sm"
                    shape="circle"
                  ></lm-flag>`
                : nothing
            }
            <span part="prefix" class="prefix">${callingCode ? `+${callingCode}` : '+'}</span>
            <span class="chevron" aria-hidden="true"></span>
          </button>
          <lm-scrollbar part="country-scroll" class="country-scroll" .focusable=${false}>
            <div
              part="country-list"
              class="country-list"
              role="listbox"
              aria-label=${msg('Country', { id: 'phoneInput.country' })}
              aria-orientation="vertical"
              aria-activedescendant=${
                activeCountry ? `${this.field.id}-country-${activeCountry.code}` : nothing
              }
              tabindex="0"
              style=${`block-size: ${this.countries.length * this.countryRowHeight}px`}
              @focus=${this.handleCountryFocus}
              @keydown=${this.handleCountryKeydown}
            >
              <div
                class="country-window"
                style=${`transform: translateY(${start * this.countryRowHeight}px)`}
              >
                ${repeat(
                  visibleCountries,
                  (option) => option.code,
                  (option, index) => this.renderCountryOption(option, start + index, country),
                )}
              </div>
            </div>
          </lm-scrollbar>
        </lm-popover>
        <input
          part="input"
          class="input"
          id=${this.field.id}
          type="tel"
          inputmode="tel"
          .value=${this.draft}
          placeholder=${this.placeholder || nothing}
          autocomplete=${this.autocomplete || nothing}
          aria-label=${this.ariaLabel || nothing}
          aria-invalid=${this.field.invalid ? 'true' : nothing}
          aria-describedby=${this.field.describedBy || nothing}
          ?required=${this.required}
          ?disabled=${this.isDisabled}
          ?readonly=${this.readonly}
          @input=${this.handleInput}
          @blur=${this.handleBlur}
          @keydown=${this.handleKeydown}
        />
      </div>
    `;
  }
}

defineElement('lm-phone-input', LmPhoneInput);

declare global {
  interface HTMLElementTagNameMap {
    'lm-phone-input': LmPhoneInput;
  }
}
