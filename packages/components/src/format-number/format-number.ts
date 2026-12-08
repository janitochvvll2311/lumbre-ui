import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates } from '@lumbre-ui/core/i18n';
import { formatLocale, formatStyles } from '../format/format.js';

export type FormatNumberType = 'decimal' | 'percent' | 'currency';
export type FormatNumberCurrencyDisplay = 'symbol' | 'narrowSymbol' | 'code' | 'name';

/**
 * Formats a number with `Intl.NumberFormat`.
 *
 * @summary Localized decimal, percent and currency formatting.
 *
 * @customElement lm-format-number
 *
 * @part base - The formatted text.
 */
export class LmFormatNumber extends LumbreElement {
  static styles = formatStyles;

  static properties = {
    value: { type: Number },
    type: { type: String },
    currency: { type: String },
    currencyDisplay: { attribute: 'currency-display', type: String },
    minimumFractionDigits: { attribute: 'minimum-fraction-digits', type: Number },
    maximumFractionDigits: { attribute: 'maximum-fraction-digits', type: Number },
    minimumIntegerDigits: { attribute: 'minimum-integer-digits', type: Number },
    noGrouping: { attribute: 'no-grouping', type: Boolean },
    locale: { type: String },
  };

  /** Number to format. */
  declare value: number;
  /** Format style. */
  declare type: FormatNumberType;
  /** ISO 4217 currency code for `type="currency"`. */
  declare currency: string;
  /** How the currency is displayed. */
  declare currencyDisplay: FormatNumberCurrencyDisplay;
  /** Minimum fraction digits. */
  declare minimumFractionDigits: number;
  /** Maximum fraction digits. */
  declare maximumFractionDigits: number;
  /** Minimum integer digits. */
  declare minimumIntegerDigits: number;
  /** Removes digit grouping separators. */
  declare noGrouping: boolean;
  /** BCP 47 locale override. */
  declare locale: string;

  constructor() {
    super();
    this.value = 0;
    this.type = 'decimal';
    this.currency = '';
    this.currencyDisplay = 'symbol';
    this.minimumFractionDigits = Number.NaN;
    this.maximumFractionDigits = Number.NaN;
    this.minimumIntegerDigits = Number.NaN;
    this.noGrouping = false;
    this.locale = '';
    enableLocaleUpdates(this);
  }

  protected render() {
    const options: Intl.NumberFormatOptions = {
      useGrouping: !this.noGrouping,
    };

    if (this.type === 'percent') options.style = 'percent';
    else if (this.type === 'currency') {
      if (!this.currency) return html`<span part="base" class="base"></span>`;
      options.style = 'currency';
      options.currency = this.currency;
      options.currencyDisplay = this.currencyDisplay;
    }

    if (Number.isFinite(this.minimumFractionDigits)) {
      options.minimumFractionDigits = this.minimumFractionDigits;
    }
    if (Number.isFinite(this.maximumFractionDigits)) {
      options.maximumFractionDigits = this.maximumFractionDigits;
    }
    if (Number.isFinite(this.minimumIntegerDigits)) {
      options.minimumIntegerDigits = this.minimumIntegerDigits;
    }

    let text: string;
    try {
      text = new Intl.NumberFormat(formatLocale(this.locale), options).format(this.value);
    } catch {
      text = '';
    }

    return html`<span part="base" class="base">${text}</span>`;
  }
}

defineElement('lm-format-number', LmFormatNumber);

declare global {
  interface HTMLElementTagNameMap {
    'lm-format-number': LmFormatNumber;
  }
}
