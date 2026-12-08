import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates } from '@lumbre-ui/core/i18n';
import { formatLocale, formatStyles } from '../format/format.js';

export type FormatBytesUnit = 'byte' | 'bit';
export type FormatBytesDisplay = 'short' | 'long' | 'narrow';

const SCALE = 1024;
const BYTE_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte', 'petabyte'] as const;
const BIT_UNITS = ['bit', 'kilobit', 'megabit', 'gigabit', 'terabit', 'petabit'] as const;

/**
 * Formats a byte or bit count with binary (1024) scaling, for example
 * `1.5 MB` or `512 bytes`.
 *
 * @summary Human-readable byte and bit formatting.
 *
 * @customElement lm-format-bytes
 *
 * @part base - The formatted text.
 */
export class LmFormatBytes extends LumbreElement {
  static styles = formatStyles;

  static properties = {
    value: { type: Number },
    unit: { type: String },
    display: { type: String },
    maximumFractionDigits: { attribute: 'maximum-fraction-digits', type: Number },
    locale: { type: String },
  };

  /** Number of bytes or bits. */
  declare value: number;
  /** Base unit. */
  declare unit: FormatBytesUnit;
  /** Unit display style. */
  declare display: FormatBytesDisplay;
  /** Maximum fraction digits. */
  declare maximumFractionDigits: number;
  /** BCP 47 locale override. */
  declare locale: string;

  constructor() {
    super();
    this.value = 0;
    this.unit = 'byte';
    this.display = 'short';
    this.maximumFractionDigits = 1;
    this.locale = '';
    enableLocaleUpdates(this);
  }

  protected render() {
    if (!Number.isFinite(this.value)) {
      return html`<span part="base" class="base"></span>`;
    }

    const absolute = Math.abs(this.value);
    const index = absolute < 1 ? 0 : Math.min(Math.floor(Math.log(absolute) / Math.log(SCALE)), 5);
    const scaled = this.value / SCALE ** index;
    const units = this.unit === 'bit' ? BIT_UNITS : BYTE_UNITS;

    let text: string;
    try {
      text = new Intl.NumberFormat(formatLocale(this.locale), {
        style: 'unit',
        unit: units[index],
        unitDisplay: this.display,
        maximumFractionDigits: Math.max(0, this.maximumFractionDigits),
      }).format(scaled);
    } catch {
      text = '';
    }

    return html`<span part="base" class="base">${text}</span>`;
  }
}

defineElement('lm-format-bytes', LmFormatBytes);

declare global {
  interface HTMLElementTagNameMap {
    'lm-format-bytes': LmFormatBytes;
  }
}
