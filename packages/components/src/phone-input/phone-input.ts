import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, formFieldStyles, LumbreFormControl } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import {
  formatPhoneAsYouType,
  formatPhoneNumber,
  getPhoneCountries,
  getPhoneCountryCallingCode,
  isPhoneCountry,
  isPhoneNumber,
  parsePhoneNumber,
} from '@lumbre-ui/core/phone';
import '../flag/flag.js';
import { phoneInputStyles } from './phone-input.styles.js';

export type PhoneInputFormat = 'national' | 'international';
export type PhoneInputSize = 'sm' | 'md' | 'lg';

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
 * @part country - The country selector.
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

  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }

  override blur(): void {
    this.input?.blur();
  }

  select(): void {
    this.input?.select();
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

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate?.(changed);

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

    if (!changed.has('country')) return;

    const select = this.renderRoot?.querySelector<HTMLSelectElement>('select');
    const country = isPhoneCountry(this.country) ? this.country : '';
    if (select && select.value !== country) select.value = country;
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

  private readonly handleCountryChange = (event: Event): void => {
    const country = (event.target as HTMLSelectElement).value;
    this.country = country;
    this.draft = this.formatDraft(this.value || this.draft);
    this.syncFormValue();
    this.validate();
  };

  private renderCountryOptions() {
    return getPhoneCountries().map(
      (country) =>
        html`<option value=${country} ?selected=${country === this.country}>
          ${country} (+${getPhoneCountryCallingCode(country)})
        </option>`,
    );
  }

  protected override renderControl() {
    const country = isPhoneCountry(this.country) ? this.country : '';
    const callingCode = getPhoneCountryCallingCode(country);

    return html`
      <div
        part="control"
        class="control ${this.field.invalid ? 'invalid' : ''} ${this.isDisabled ? 'disabled' : ''}"
      >
        <span class="country">
          <span class="country-display" aria-hidden="true">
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
          </span>
          <select
            part="country"
            class="country-select"
            aria-label=${msg('Country', { id: 'phoneInput.country' })}
            .value=${country}
            ?disabled=${this.isDisabled || this.readonly}
            @change=${this.handleCountryChange}
          >
            <option value="" disabled ?selected=${!country}>
              ${msg('Country', { id: 'phoneInput.country' })}
            </option>
            ${this.renderCountryOptions()}
          </select>
        </span>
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
