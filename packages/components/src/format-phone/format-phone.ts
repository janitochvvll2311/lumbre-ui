import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { formatPhoneNumber, type PhoneNumberFormat } from '@lumbre-ui/core/phone';
import { formatStyles } from '../format/format.js';

/**
 * Formats a phone number with international numbering-plan rules.
 *
 * It accepts E.164 or national input. National input requires `country` to
 * resolve the default region. Unparseable values are rendered as provided.
 *
 * @summary Localized phone number formatting.
 *
 * @customElement lm-format-phone
 *
 * @part base - The formatted text.
 */
export class LmFormatPhone extends LumbreElement {
  static styles = formatStyles;

  static properties = {
    value: { type: String },
    country: { type: String },
    format: { type: String },
  };

  /** Phone number in international or national form. */
  declare value: string;
  /** ISO 3166-1 alpha-2 country used for national input. */
  declare country: string;
  /** Output format. */
  declare format: PhoneNumberFormat;

  constructor() {
    super();
    this.value = '';
    this.country = '';
    this.format = 'national';
  }

  protected render() {
    const text =
      formatPhoneNumber(this.value, {
        defaultCountry: this.country,
        format: this.format,
      }) || this.value.trim();

    return html`<span part="base" class="base">${text}</span>`;
  }
}

defineElement('lm-format-phone', LmFormatPhone);

declare global {
  interface HTMLElementTagNameMap {
    'lm-format-phone': LmFormatPhone;
  }
}
