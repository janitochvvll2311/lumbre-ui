import { html, nothing, type PropertyValues } from 'lit';
import { createId, defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, getLocale, msg } from '@lumbre-ui/core/i18n';
import { timeListStyles } from './time-list.styles.js';
import {
  formatHourLabel,
  formatTime,
  normalizeTime,
  parseTime,
  resolveHourFormat,
  type HourFormat,
  type TimeParts,
  type TimePrecision,
} from './time-utils.js';

interface TimeOption {
  value: number;
  label: string;
  disabled: boolean;
}

interface TimeColumn {
  kind: 'hours' | 'minutes' | 'seconds';
  part: string;
  label: string;
  options: TimeOption[];
  selected: number;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * A presentational time selector built from hour, minute and second columns.
 *
 * The list owns the time grid, step filtering, min/max bounds and keyboard
 * navigation. It emits the chosen local time in `HH:mm` or `HH:mm:ss` format but
 * does not render an input, popover or form state; pair it with
 * `lm-time-picker` for that.
 *
 * @summary Accessible time columns with localized labels.
 *
 * @customElement lm-time-list
 *
 * @part base - The list wrapper.
 * @part columns - The column container.
 * @part column - A time column.
 * @part option - A time option.
 *
 * @cssprop --lm-time-list-option-size - Minimum option height.
 * @cssprop --lm-time-list-column-size - Column width.
 * @cssprop --lm-time-list-max-block - Maximum column height before scrolling.
 *
 * @fires lm-change - Emitted when the user chooses a time. `detail.value` is `HH:mm` or `HH:mm:ss`.
 * @fires lm-confirm - Emitted when the user presses Enter on a column.
 */
export class LmTimeList extends LumbreElement {
  static styles = timeListStyles;

  static properties = {
    value: { type: String },
    min: { type: String },
    max: { type: String },
    step: { type: Number },
    precision: { type: String, reflect: true },
    hourFormat: { attribute: 'hour-format', type: String },
    locale: { type: String },
    label: { type: String },
  };

  /** Selected local time (`HH:mm` or `HH:mm:ss`). */
  declare value: string;
  /** Minimum selectable local time. */
  declare min: string;
  /** Maximum selectable local time. */
  declare max: string;
  /** Minute increment used to build the minute column. */
  declare step: number;
  /** Visible columns. */
  declare precision: TimePrecision;
  /** Preferred hour format. `auto` follows the locale. */
  declare hourFormat: HourFormat;
  /** BCP 47 locale override. */
  declare locale: string;
  /** Accessible name for the time columns. */
  declare label: string;

  private readonly listId = createId('lm-time-list');
  private activeColumn = 0;

  constructor() {
    super();
    this.value = '';
    this.min = '';
    this.max = '';
    this.step = 15;
    this.precision = 'minute';
    this.hourFormat = 'auto';
    this.locale = '';
    this.label = '';
    enableLocaleUpdates(this, () => this.requestUpdate());
  }

  private get resolvedLocale(): string {
    return this.locale || getLocale();
  }

  private get resolvedHourFormat(): '12' | '24' {
    return resolveHourFormat(this.hourFormat, this.resolvedLocale);
  }

  private get baseParts(): TimeParts {
    const normalized = normalizeTime(this.value || '00:00', this.precision, this.step);
    return parseTime(normalized) ?? { hours: 0, minutes: 0, seconds: 0 };
  }

  private get normalizedValue(): string {
    return formatTime(this.baseParts, this.precision);
  }

  private get visibleKinds(): Array<TimeColumn['kind']> {
    if (this.precision === 'hour') return ['hours'];
    if (this.precision === 'second') return ['hours', 'minutes', 'seconds'];
    return ['hours', 'minutes'];
  }

  private get minValue(): string {
    return normalizeTime(this.min, 'second', 1) || '';
  }

  private get maxValue(): string {
    return normalizeTime(this.max, 'second', 1) || '';
  }

  private optionId(kind: TimeColumn['kind'], value: number): string {
    return `${this.listId}-${kind}-${value}`;
  }

  private columnId(index: number): string {
    return `${this.listId}-column-${index}`;
  }

  private candidate(kind: TimeColumn['kind'], value: number): string {
    const parts = { ...this.baseParts };
    if (kind === 'hours') parts.hours = value;
    else if (kind === 'minutes') parts.minutes = value;
    else parts.seconds = value;
    return formatTime(parts, 'second');
  }

  private isDisabled(kind: TimeColumn['kind'], value: number): boolean {
    const value2 = this.candidate(kind, value);
    if (this.minValue && value2 < this.minValue) return true;
    if (this.maxValue && value2 > this.maxValue) return true;
    return false;
  }

  private buildColumns(): TimeColumn[] {
    const parts = this.baseParts;
    const locale = this.resolvedLocale;
    const format = this.resolvedHourFormat;
    const columns: TimeColumn[] = [];

    for (const kind of this.visibleKinds) {
      if (kind === 'hours') {
        columns.push({
          kind,
          part: 'hour',
          label: this.label || msg('Hours', { id: 'timeList.hours' }),
          selected: parts.hours,
          options: Array.from({ length: 24 }, (_, hours) => ({
            value: hours,
            label: formatHourLabel(hours, format, locale),
            disabled: this.isDisabled('hours', hours),
          })),
        });
        continue;
      }

      if (kind === 'minutes') {
        const step = Math.max(1, Math.floor(this.step));
        const options: number[] = [];
        for (let minutes = 0; minutes < 60; minutes += step) options.push(minutes);
        columns.push({
          kind,
          part: 'minute',
          label: msg('Minutes', { id: 'timeList.minutes' }),
          selected: parts.minutes,
          options: options.map((minutes) => ({
            value: minutes,
            label: pad(minutes),
            disabled: this.isDisabled('minutes', minutes),
          })),
        });
        continue;
      }

      columns.push({
        kind,
        part: 'second',
        label: msg('Seconds', { id: 'timeList.seconds' }),
        selected: parts.seconds,
        options: Array.from({ length: 60 }, (_, seconds) => ({
          value: seconds,
          label: pad(seconds),
          disabled: this.isDisabled('seconds', seconds),
        })),
      });
    }

    return columns;
  }

  /** The canonical value for the current precision and step. */
  get resolvedValue(): string {
    return this.normalizedValue;
  }

  override focus(options?: FocusOptions): void {
    this.focusColumn(this.activeColumn, options);
  }

  override blur(): void {
    this.renderRoot.querySelector<HTMLElement>('.column')?.blur();
  }

  protected override updated(_changed: PropertyValues<this>): void {
    super.updated?.(_changed);
    this.scrollActiveIntoView();
  }

  private focusColumn(index: number, options?: FocusOptions): void {
    const columns = this.renderRoot.querySelectorAll<HTMLElement>('.column');
    if (!columns.length) return;
    const bounded = Math.max(0, Math.min(index, columns.length - 1));
    this.activeColumn = bounded;
    columns[bounded]?.focus(options);
    this.scrollActiveIntoView();
  }

  private scrollActiveIntoView(): void {
    const column = this.columnElements[this.activeColumn];
    if (!column) return;
    const active = column.querySelector<HTMLElement>('[aria-selected="true"]');
    active?.scrollIntoView({ block: 'nearest' });
  }

  private select(kind: TimeColumn['kind'], value: number): void {
    if (this.isDisabled(kind, value)) return;

    const parts = { ...this.baseParts };
    if (kind === 'hours') parts.hours = value;
    else if (kind === 'minutes') parts.minutes = value;
    else parts.seconds = value;

    const next = formatTime(parts, this.precision);
    if (next === this.value) return;

    this.value = next;
    this.emit('lm-change', { value: next });
  }

  private columnIndexForKind(kind: TimeColumn['kind']): number {
    return this.visibleKinds.indexOf(kind);
  }

  private get columnElements(): HTMLElement[] {
    return Array.from(this.renderRoot.querySelectorAll<HTMLElement>('.column'));
  }

  private readonly handleColumnClick = (event: MouseEvent): void => {
    const target = event.currentTarget as HTMLElement;
    const index = Number(target.dataset.index ?? 0);
    this.activeColumn = index;
  };

  private readonly handleOptionMouseDown = (event: MouseEvent): void => {
    // Keep focus on the listbox column so aria-activedescendant stays valid.
    event.preventDefault();
  };

  private readonly handleOptionClick = (
    event: MouseEvent,
    kind: TimeColumn['kind'],
    value: number,
  ): void => {
    event.stopPropagation();
    this.activeColumn = this.columnIndexForKind(kind);
    this.select(kind, value);
    this.focusColumn(this.activeColumn);
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return;
    const origin = event.currentTarget as HTMLElement;
    const column = origin.closest<HTMLElement>('.column');
    if (!column) return;

    const index = Number(column.dataset.index ?? 0);
    const columns = this.buildColumns();
    const current = columns[index];
    if (!current) return;

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        event.stopPropagation();
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        const values = current.options.map((option) => option.value);
        const selected = values.indexOf(current.selected);
        let next = selected + direction;
        while (next >= 0 && next < values.length && current.options[next]?.disabled)
          next += direction;
        if (next < 0 || next >= values.length) return;
        const option = current.options[next];
        if (option) this.select(current.kind, option.value);
        void this.updateComplete.then(() => this.focusColumn(index));
        break;
      }
      case 'Home':
      case 'End': {
        event.preventDefault();
        event.stopPropagation();
        const ordered = event.key === 'Home' ? current.options : [...current.options].reverse();
        const option = ordered.find((item) => !item.disabled);
        if (option) this.select(current.kind, option.value);
        void this.updateComplete.then(() => this.focusColumn(index));
        break;
      }
      case 'ArrowLeft':
      case 'ArrowRight': {
        event.preventDefault();
        event.stopPropagation();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        this.focusColumn(index + direction);
        break;
      }
      case 'Enter':
        event.preventDefault();
        event.stopPropagation();
        this.emit('lm-confirm', { value: this.normalizedValue });
        break;
      default:
        break;
    }
  };

  protected render() {
    const columns = this.buildColumns();
    const baseLabel = this.label || msg('Time', { id: 'timeList.label' });

    return html`
      <div part="base" class="base" role="group" aria-label=${baseLabel}>
        <div part="columns" class="columns">
          ${columns.map(
            (column, index) => html`
              <div
                part="column"
                class="column"
                data-index=${index}
                data-kind=${column.kind}
                id=${this.columnId(index)}
                role="listbox"
                aria-label=${column.label}
                aria-activedescendant=${this.optionId(column.kind, column.selected)}
                tabindex="0"
                @click=${this.handleColumnClick}
                @keydown=${this.handleKeydown}
              >
                ${column.options.map(
                  (option) => html`
                    <div
                      part="option"
                      class="option ${column.kind === 'hours' ? 'hour' : ''}"
                      id=${this.optionId(column.kind, option.value)}
                      role="option"
                      aria-selected=${column.selected === option.value ? 'true' : 'false'}
                      aria-disabled=${option.disabled ? 'true' : nothing}
                      @mousedown=${this.handleOptionMouseDown}
                      @click=${(event: MouseEvent) =>
                        this.handleOptionClick(event, column.kind, option.value)}
                      @keydown=${this.handleKeydown}
                    >
                      ${option.label}
                    </div>
                  `,
                )}
              </div>
            `,
          )}
        </div>
      </div>
    `;
  }
}

defineElement('lm-time-list', LmTimeList);

declare global {
  interface HTMLElementTagNameMap {
    'lm-time-list': LmTimeList;
  }
}
