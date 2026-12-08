import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates } from '@lumbre-ui/core/i18n';
import { formatLocale, formatStyles } from '../format/format.js';

export type FormatDateWeekday = 'narrow' | 'short' | 'long' | '';
export type FormatDateEra = 'narrow' | 'short' | 'long' | '';
export type FormatDateYear = 'numeric' | '2-digit' | '';
export type FormatDateMonth = 'numeric' | '2-digit' | 'narrow' | 'short' | 'long' | '';
export type FormatDateDay = 'numeric' | '2-digit' | '';
export type FormatDateHour = 'numeric' | '2-digit' | '';
export type FormatDateMinute = 'numeric' | '2-digit' | '';
export type FormatDateSecond = 'numeric' | '2-digit' | '';
export type FormatDateTimeZoneName =
  | 'short'
  | 'long'
  | 'shortOffset'
  | 'longOffset'
  | 'shortGeneric'
  | 'longGeneric'
  | '';
export type FormatDateHourFormat = 'auto' | '12' | '24';

/**
 * Formats a date with `Intl.DateTimeFormat`.
 *
 * The `date` attribute accepts any value understood by `new Date()`. When no
 * date parts are set, the locale's default date representation is used.
 *
 * @summary Localized date and time formatting.
 *
 * @customElement lm-format-date
 *
 * @part base - The formatted text.
 */
export class LmFormatDate extends LumbreElement {
  static styles = formatStyles;

  static properties = {
    date: { type: String },
    weekday: { type: String },
    era: { type: String },
    year: { type: String },
    month: { type: String },
    day: { type: String },
    hour: { type: String },
    minute: { type: String },
    second: { type: String },
    timeZoneName: { attribute: 'time-zone-name', type: String },
    timeZone: { attribute: 'time-zone', type: String },
    hourFormat: { attribute: 'hour-format', type: String },
    locale: { type: String },
  };

  /** Date string or timestamp. */
  declare date: string;
  /** Weekday representation. */
  declare weekday: FormatDateWeekday;
  /** Era representation. */
  declare era: FormatDateEra;
  /** Year representation. */
  declare year: FormatDateYear;
  /** Month representation. */
  declare month: FormatDateMonth;
  /** Day representation. */
  declare day: FormatDateDay;
  /** Hour representation. */
  declare hour: FormatDateHour;
  /** Minute representation. */
  declare minute: FormatDateMinute;
  /** Second representation. */
  declare second: FormatDateSecond;
  /** Time-zone name representation. */
  declare timeZoneName: FormatDateTimeZoneName;
  /** IANA time zone. */
  declare timeZone: string;
  /** 12-hour, 24-hour or locale default. */
  declare hourFormat: FormatDateHourFormat;
  /** BCP 47 locale override. */
  declare locale: string;

  constructor() {
    super();
    this.date = '';
    this.weekday = '';
    this.era = '';
    this.year = 'numeric';
    this.month = 'numeric';
    this.day = 'numeric';
    this.hour = '';
    this.minute = '';
    this.second = '';
    this.timeZoneName = '';
    this.timeZone = '';
    this.hourFormat = 'auto';
    this.locale = '';
    enableLocaleUpdates(this);
  }

  protected render() {
    const date = new Date(this.date);
    if (Number.isNaN(date.getTime())) {
      return html`<span part="base" class="base"></span>`;
    }

    const options: Intl.DateTimeFormatOptions = {};
    if (this.weekday) options.weekday = this.weekday;
    if (this.era) options.era = this.era;
    if (this.year) options.year = this.year;
    if (this.month) options.month = this.month;
    if (this.day) options.day = this.day;
    if (this.hour) options.hour = this.hour;
    if (this.minute) options.minute = this.minute;
    if (this.second) options.second = this.second;
    if (this.timeZoneName) options.timeZoneName = this.timeZoneName;
    if (this.timeZone) options.timeZone = this.timeZone;
    if (this.hourFormat === '12') options.hour12 = true;
    else if (this.hourFormat === '24') options.hour12 = false;

    let text: string;
    try {
      text = new Intl.DateTimeFormat(formatLocale(this.locale), options).format(date);
    } catch {
      text = '';
    }

    return html`<span part="base" class="base">${text}</span>`;
  }
}

defineElement('lm-format-date', LmFormatDate);

declare global {
  interface HTMLElementTagNameMap {
    'lm-format-date': LmFormatDate;
  }
}
