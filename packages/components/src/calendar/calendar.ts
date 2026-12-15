import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, getLocale, msg } from '@lumbre-ui/core/i18n';
import { calendarStyles } from './calendar.styles.js';
import {
  addDays,
  addMonths,
  clampISODate,
  dayOfWeek,
  daysInMonth,
  isWithinBounds,
  monthKey,
  parseISODate,
  startOfMonth,
  todayISO,
} from './date-utils.js';

interface WeekInfo {
  firstDay?: number;
}

function localeFirstDay(locale: string): number {
  try {
    const info = (new Intl.Locale(locale) as Intl.Locale & { weekInfo?: WeekInfo }).weekInfo;
    if (info?.firstDay) return info.firstDay % 7;
  } catch {
    // Older engines without Intl.Locale.weekInfo fall back to Sunday.
  }
  return 0;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function formatLocaleDate(
  locale: string,
  value: string,
  options: Intl.DateTimeFormatOptions,
): string {
  const date = parseISODate(value);
  if (!date) return '';
  try {
    return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(date);
  } catch {
    return '';
  }
}

/**
 * A presentational month calendar with a focusable date grid.
 *
 * The calendar owns month navigation, localized labels, min/max bounds and
 * roving keyboard focus. It emits the chosen ISO date but does not render an
 * input, popover or form state; pair it with `lm-date-picker` for that.
 *
 * @summary Accessible month grid with localized dates.
 *
 * @customElement lm-calendar
 *
 * @part base - The calendar wrapper.
 * @part header - The month header.
 * @part nav-button - Previous and next month buttons.
 * @part month - The visible month label.
 * @part weekdays - The weekday header row.
 * @part weekday - A weekday header cell.
 * @part weeks - The week rows wrapper.
 * @part week - A week row.
 * @part day - A day button.
 *
 * @cssprop --lm-calendar-day-size - Minimum size of a day cell.
 * @cssprop --lm-calendar-gap - Horizontal gap between weekday header cells.
 * @cssprop --lm-calendar-row-gap - Vertical gap between week rows.
 * @cssprop --lm-calendar-bg - Calendar background.
 * @cssprop --lm-calendar-fg - Calendar text color.
 * @cssprop --lm-calendar-muted - Outside-month and disabled text color.
 * @cssprop --lm-calendar-selected-bg - Selected day background.
 * @cssprop --lm-calendar-selected-fg - Selected day text color.
 * @cssprop --lm-calendar-range-bg - In-range day background.
 * @cssprop --lm-calendar-range-fg - In-range day text color.
 * @cssprop --lm-calendar-today-color - Today marker color.
 *
 * @fires lm-change - Emitted when the user chooses a date. `detail.value` is an ISO date.
 */
export class LmCalendar extends LumbreElement {
  static styles = calendarStyles;

  static properties = {
    value: { type: String },
    month: { type: String },
    min: { type: String },
    max: { type: String },
    rangeStart: { attribute: 'range-start', type: String },
    rangeEnd: { attribute: 'range-end', type: String },
    locale: { type: String },
    firstDayOfWeek: { attribute: 'first-day-of-week', type: Number },
    label: { type: String },
  };

  /** Selected ISO date (`YYYY-MM-DD`). */
  declare value: string;
  /** Visible month (`YYYY-MM`). Derived from the value or today when empty. */
  declare month: string;
  /** Minimum selectable ISO date. */
  declare min: string;
  /** Maximum selectable ISO date. */
  declare max: string;
  /** Start of a highlighted range. */
  declare rangeStart: string;
  /** End of a highlighted range. When empty, hovering previews the range. */
  declare rangeEnd: string;
  /** BCP 47 locale override. */
  declare locale: string;
  /** First day of the week: 0 = Sunday … 6 = Saturday. Derived from the locale when unset. */
  declare firstDayOfWeek: number | undefined;
  /** Accessible name for the date grid. */
  declare label: string;

  private focusedDate = '';
  private rangeHover = '';
  private initialised = false;

  constructor() {
    super();
    this.value = '';
    this.month = '';
    this.min = '';
    this.max = '';
    this.rangeStart = '';
    this.rangeEnd = '';
    this.locale = '';
    this.label = '';
    this.focusedDate = '';
    enableLocaleUpdates(this);
  }

  /** Effective locale used for labels. */
  get resolvedLocale(): string {
    return this.locale || getLocale();
  }

  override focus(options?: FocusOptions): void {
    if (!this.focusedDate) this.focusedDate = this.defaultFocusDate();
    this.focusedDate = this.clampFocus(this.focusedDate);
    this.month = monthKey(this.focusedDate);
    this.requestUpdate();
    void this.updateComplete.then(() => this.focusCell(options));
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!this.initialised) {
      this.initialised = true;
      const current = parseISODate(this.value) ? this.value : todayISO();
      this.focusedDate = this.clampFocus(current);
      if (!this.month) this.month = monthKey(this.focusedDate);
    }

    if (changed.has('value') && parseISODate(this.value)) {
      this.month = monthKey(this.value);
      this.focusedDate = this.value;
    }

    if (changed.has('month') && this.month) {
      const current = this.focusedDate || this.defaultFocusDate();
      if (monthKey(current) !== this.month) {
        const day = Math.min(Number(current.slice(8, 10)) || 1, daysInMonth(`${this.month}-01`));
        this.focusedDate = this.clampFocus(`${this.month}-${pad(day)}`);
      }
    }

    if (changed.has('rangeStart') || changed.has('rangeEnd')) this.rangeHover = '';
  }

  private get visibleMonth(): string {
    const candidate = this.month || monthKey(this.value) || monthKey(todayISO());
    return /^\d{4}-\d{2}$/.test(candidate) ? candidate : monthKey(todayISO());
  }

  private get weekStart(): number {
    const configured = this.firstDayOfWeek;
    if (
      configured !== undefined &&
      Number.isInteger(configured) &&
      configured >= 0 &&
      configured <= 6
    ) {
      return configured;
    }
    return localeFirstDay(this.resolvedLocale);
  }

  private get gridStart(): string {
    const first = startOfMonth(`${this.visibleMonth}-01`);
    const offset = (dayOfWeek(first) - this.weekStart + 7) % 7;
    return addDays(first, -offset);
  }

  private get gridDays(): string[] {
    const start = this.gridStart;
    return Array.from({ length: 42 }, (_, index) => addDays(start, index));
  }

  private get weeks(): string[][] {
    const days = this.gridDays;
    return Array.from({ length: 6 }, (_, week) => days.slice(week * 7, week * 7 + 7));
  }

  private get weekdayLabels(): Array<{ short: string; long: string }> {
    const sunday = '2024-01-07';
    return Array.from({ length: 7 }, (_, index) => {
      const date = addDays(sunday, this.weekStart + index);
      return {
        short: formatLocaleDate(this.resolvedLocale, date, { weekday: 'narrow' }),
        long: formatLocaleDate(this.resolvedLocale, date, { weekday: 'long' }),
      };
    });
  }

  private get monthLabel(): string {
    return formatLocaleDate(this.resolvedLocale, `${this.visibleMonth}-01`, {
      month: 'long',
      year: 'numeric',
    });
  }

  private get today(): string {
    return todayISO();
  }

  private defaultFocusDate(): string {
    if (parseISODate(this.value)) return this.value;
    const today = this.today;
    if (isWithinBounds(today, this.min, this.max)) return today;
    const first = startOfMonth(`${this.visibleMonth}-01`);
    if (isWithinBounds(first, this.min, this.max)) return first;
    return clampISODate(first, this.min, this.max);
  }

  private clampFocus(value: string): string {
    if (!parseISODate(value)) return this.defaultFocusDate();
    return clampISODate(value, this.min, this.max);
  }

  private isDisabled(value: string): boolean {
    return !isWithinBounds(value, this.min, this.max);
  }

  private moveFocus(next: string): void {
    const clamped = this.clampFocus(next);
    this.focusedDate = clamped;
    this.month = monthKey(clamped);
    this.requestUpdate();
    void this.updateComplete.then(() => this.focusCell());
  }

  private focusCell(options?: FocusOptions): void {
    const cell = this.renderRoot?.querySelector<HTMLElement>(`[data-date="${this.focusedDate}"]`);
    if (!cell) return;
    cell.focus(options ?? { preventScroll: true });
    cell.scrollIntoView({ block: 'nearest' });
  }

  private navigate(months: number, moveFocus = false): void {
    const nextMonth = addMonths(`${this.visibleMonth}-01`, months);
    const nextFirst = startOfMonth(`${monthKey(nextMonth)}-01`);
    const nextLast = `${monthKey(nextMonth)}-${pad(daysInMonth(nextFirst))}`;

    if ((this.min && nextLast < this.min) || (this.max && nextFirst > this.max)) return;

    this.month = monthKey(nextMonth);
    const day = Math.min(
      Number(this.focusedDate.slice(8, 10)) || 1,
      daysInMonth(`${this.month}-01`),
    );
    this.focusedDate = this.clampFocus(`${this.month}-${pad(day)}`);
    this.requestUpdate();
    if (moveFocus) void this.updateComplete.then(() => this.focusCell());
  }

  private select(value: string): void {
    if (this.isDisabled(value)) return;
    this.value = value;
    this.focusedDate = value;
    this.month = monthKey(value);
    this.emit('lm-change', { value });
    this.requestUpdate();
  }

  private readonly handleNextMonth = (): void => this.navigate(1);
  private readonly handlePreviousMonth = (): void => this.navigate(-1);

  private readonly handleDayClick = (value: string): void => {
    this.select(value);
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;

    const current = this.focusedDate || this.defaultFocusDate();
    const rtl = this.matches(':dir(rtl)');
    let next: string;

    switch (event.key) {
      case 'ArrowLeft':
        next = addDays(current, rtl ? 1 : -1);
        break;
      case 'ArrowRight':
        next = addDays(current, rtl ? -1 : 1);
        break;
      case 'ArrowUp':
        next = addDays(current, -7);
        break;
      case 'ArrowDown':
        next = addDays(current, 7);
        break;
      case 'Home': {
        const offset = (dayOfWeek(current) - this.weekStart + 7) % 7;
        next = addDays(current, -offset);
        break;
      }
      case 'End': {
        const offset = (dayOfWeek(current) - this.weekStart + 7) % 7;
        next = addDays(current, 6 - offset);
        break;
      }
      case 'PageUp':
        next = addMonths(current, event.shiftKey ? -12 : -1);
        break;
      case 'PageDown':
        next = addMonths(current, event.shiftKey ? 12 : 1);
        break;
      default:
        return;
    }

    event.preventDefault();
    this.moveFocus(next);
  };

  private renderWeekday(label: { short: string; long: string }) {
    return html`<span part="weekday" class="weekday" role="columnheader" aria-label=${label.long}
      >${label.short}</span
    >`;
  }

  private get rangeMode(): boolean {
    return Boolean(this.rangeStart || this.rangeEnd);
  }

  private get rangeBounds(): { start: string; end: string } | null {
    const start = this.rangeStart;
    if (!start) return null;
    const end = this.rangeEnd || this.rangeHover || start;
    return start <= end ? { start, end } : { start: end, end: start };
  }

  private isInRange(value: string): boolean {
    const bounds = this.rangeBounds;
    return Boolean(bounds && value >= bounds.start && value <= bounds.end);
  }

  private isRangeEndpoint(value: string): boolean {
    const bounds = this.rangeBounds;
    return Boolean(bounds && (value === bounds.start || value === bounds.end));
  }

  private isRangeStart(value: string): boolean {
    return this.rangeBounds?.start === value;
  }

  private isRangeEnd(value: string): boolean {
    return this.rangeBounds?.end === value;
  }

  private readonly handleDayPointerOver = (value: string): void => {
    if (!this.rangeStart || this.rangeEnd) return;
    if (this.rangeHover === value) return;
    this.rangeHover = value;
    this.requestUpdate();
  };

  private readonly handleGridPointerLeave = (): void => {
    if (!this.rangeHover) return;
    this.rangeHover = '';
    this.requestUpdate();
  };

  private renderDay(value: string) {
    const date = parseISODate(value);
    if (!date) return nothing;

    const outside = monthKey(value) !== this.visibleMonth;
    const selected = this.rangeMode ? this.isRangeEndpoint(value) : value === this.value;
    const inRange = this.rangeMode && this.isInRange(value);
    const rangeStart = this.rangeMode && this.isRangeStart(value);
    const rangeEnd = this.rangeMode && this.isRangeEnd(value);
    const today = value === this.today;
    const disabled = this.isDisabled(value);
    const focused = value === this.focusedDate;
    const label = formatLocaleDate(this.resolvedLocale, value, { dateStyle: 'full' });

    return html`
      <button
        part="day"
        class="day ${outside ? 'outside' : ''} ${selected ? 'selected' : ''} ${
          inRange ? 'in-range' : ''
        } ${rangeStart ? 'range-start' : ''} ${rangeEnd ? 'range-end' : ''} ${
          today ? 'today' : ''
        } ${disabled ? 'disabled' : ''}"
        type="button"
        role="gridcell"
        data-date=${value}
        tabindex=${focused ? '0' : '-1'}
        aria-label=${label}
        aria-selected=${selected || inRange ? 'true' : 'false'}
        aria-current=${today ? 'date' : nothing}
        aria-disabled=${disabled ? 'true' : nothing}
        @click=${() => this.handleDayClick(value)}
        @pointerover=${() => this.handleDayPointerOver(value)}
      >
        ${date.getUTCDate()}
      </button>
    `;
  }

  protected render() {
    const weeks = this.weeks;
    const weekdays = this.weekdayLabels;

    return html`
      <div part="base" class="base">
        <div part="header" class="header">
          <button
            part="nav-button"
            class="nav"
            type="button"
            aria-label=${msg('Previous month', { id: 'calendar.previousMonth' })}
            @click=${this.handlePreviousMonth}
          >
            <span class="chevron previous" aria-hidden="true"></span>
          </button>
          <div part="month" class="month" aria-live="polite">${this.monthLabel}</div>
          <button
            part="nav-button"
            class="nav"
            type="button"
            aria-label=${msg('Next month', { id: 'calendar.nextMonth' })}
            @click=${this.handleNextMonth}
          >
            <span class="chevron next" aria-hidden="true"></span>
          </button>
        </div>

        <div
          part="weeks"
          class="weeks"
          role="grid"
          aria-label=${this.label || msg('Calendar', { id: 'calendar.label' })}
          @keydown=${this.handleKeyDown}
          @pointerleave=${this.handleGridPointerLeave}
        >
          <div part="weekdays" class="weekdays" role="row">
            ${weekdays.map((label) => this.renderWeekday(label))}
          </div>
          ${weeks.map(
            (week) => html`
              <div part="week" class="week" role="row">
                ${week.map((day) => this.renderDay(day))}
              </div>
            `,
          )}
        </div>
      </div>
    `;
  }
}

defineElement('lm-calendar', LmCalendar);

declare global {
  interface HTMLElementTagNameMap {
    'lm-calendar': LmCalendar;
  }
}
