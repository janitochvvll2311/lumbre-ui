import { html, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates } from '@lumbre-ui/core/i18n';
import { formatLocale, formatStyles } from '../format/format.js';

export type RelativeTimeFormat = 'long' | 'short' | 'narrow';
export type RelativeTimeNumeric = 'always' | 'auto';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

/**
 * Formats a date relative to now with `Intl.RelativeTimeFormat`.
 *
 * Set `sync` to refresh the output periodically while the element is
 * connected. Synchronization runs only in the browser.
 *
 * @summary Localized relative time such as "3 days ago" or "in 2 hours".
 *
 * @customElement lm-relative-time
 *
 * @part base - The formatted text.
 */
export class LmRelativeTime extends LumbreElement {
  static styles = formatStyles;

  static properties = {
    date: { type: String },
    format: { type: String },
    numeric: { type: String },
    sync: { type: Boolean },
    locale: { type: String },
  };

  /** Date string or timestamp. */
  declare date: string;
  /** Relative time style. */
  declare format: RelativeTimeFormat;
  /** Always returns a numeric value or allows "yesterday"-style output. */
  declare numeric: RelativeTimeNumeric;
  /** Refreshes the output periodically while connected. */
  declare sync: boolean;
  /** BCP 47 locale override. */
  declare locale: string;

  private timer: number | undefined;

  constructor() {
    super();
    this.date = '';
    this.format = 'long';
    this.numeric = 'auto';
    this.sync = false;
    this.locale = '';
    enableLocaleUpdates(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.sync) this.startTimer();
  }

  override disconnectedCallback(): void {
    this.stopTimer();
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (!changed.has('sync')) return;
    if (this.sync) this.startTimer();
    else this.stopTimer();
  }

  protected render() {
    const target = new Date(this.date).getTime();
    if (Number.isNaN(target)) {
      return html`<span part="base" class="base"></span>`;
    }

    const seconds = (target - Date.now()) / 1000;
    const absolute = Math.abs(seconds);
    let divisor = 1;
    let unit: Intl.RelativeTimeFormatUnit = 'second';
    if (absolute >= YEAR) {
      divisor = YEAR;
      unit = 'year';
    } else if (absolute >= MONTH) {
      divisor = MONTH;
      unit = 'month';
    } else if (absolute >= WEEK) {
      divisor = WEEK;
      unit = 'week';
    } else if (absolute >= DAY) {
      divisor = DAY;
      unit = 'day';
    } else if (absolute >= HOUR) {
      divisor = HOUR;
      unit = 'hour';
    } else if (absolute >= MINUTE) {
      divisor = MINUTE;
      unit = 'minute';
    }

    let text: string;
    try {
      text = new Intl.RelativeTimeFormat(formatLocale(this.locale), {
        localeMatcher: 'best fit',
        numeric: this.numeric,
        style: this.format,
      }).format(Math.round(seconds / divisor), unit);
    } catch {
      text = '';
    }

    return html`<span part="base" class="base">${text}</span>`;
  }

  private startTimer(): void {
    if (typeof window === 'undefined' || this.timer !== undefined) return;
    this.timer = window.setInterval(() => this.requestUpdate(), 60_000);
  }

  private stopTimer(): void {
    if (this.timer === undefined) return;
    if (typeof window !== 'undefined') window.clearInterval(this.timer);
    this.timer = undefined;
  }
}

defineElement('lm-relative-time', LmRelativeTime);

declare global {
  interface HTMLElementTagNameMap {
    'lm-relative-time': LmRelativeTime;
  }
}
