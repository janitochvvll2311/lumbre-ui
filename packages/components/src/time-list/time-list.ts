import { html, nothing, type PropertyValues } from 'lit';
import { createId, defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, getLocale, msg } from '@lumbre-ui/core/i18n';
import '../scrollbar/scrollbar.js';
import { timeListStyles } from './time-list.styles.js';
import {
  formatHourLabel,
  formatTime,
  formatTimeFromSeconds,
  normalizeTime,
  parseTime,
  resolveHourFormat,
  timeToSeconds,
  type HourFormat,
  type TimeParts,
  type TimePrecision,
} from './time-utils.js';

interface TimeSlot {
  seconds: number;
  value: string;
  label: string;
  disabled: boolean;
  hourStart: boolean;
}

const DAY_SECONDS = 86400;

/**
 * A presentational time selector rendered as a continuous strip of step slots.
 *
 * The list owns the time grid, step filtering, min/max bounds and keyboard
 * navigation. It emits the chosen local time in `HH:mm` or `HH:mm:ss` format but
 * does not render an input, popover or form state; pair it with
 * `lm-time-picker` for that.
 *
 * @summary Accessible horizontal strip of time steps.
 *
 * @customElement lm-time-list
 *
 * @part base - The list wrapper.
 * @part strip - The horizontal scroll container.
 * @part track - The focusable option track.
 * @part option - A time option.
 *
 * @cssprop --lm-time-list-option-size - Minimum option height.
 * @cssprop --lm-time-list-option-min-inline - Minimum option width.
 * @cssprop --lm-time-list-max-inline - Maximum strip width before scrolling.
 *
 * @fires lm-change - Emitted when the user chooses a time. `detail.value` is `HH:mm` or `HH:mm:ss`.
 * @fires lm-confirm - Emitted when the user presses Enter on the strip.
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
  /** Increment between slots, interpreted in minutes (or seconds for second precision). */
  declare step: number;
  /** Formatting precision of the value and labels. */
  declare precision: TimePrecision;
  /** Preferred hour format. `auto` follows the locale. */
  declare hourFormat: HourFormat;
  /** BCP 47 locale override. */
  declare locale: string;
  /** Accessible name for the time strip. */
  declare label: string;

  private readonly listId = createId('lm-time-list');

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

  private get selectedSeconds(): number {
    const parts = this.baseParts;
    return parts.hours * 3600 + parts.minutes * 60 + parts.seconds;
  }

  private get stepSeconds(): number {
    if (this.precision === 'hour') {
      return Math.max(1, Math.round(Math.max(60, this.step) / 60)) * 3600;
    }
    if (this.precision === 'second') return Math.max(1, Math.floor(this.step));
    return Math.max(1, Math.floor(this.step)) * 60;
  }

  private get lowerBound(): number {
    return timeToSeconds(normalizeTime(this.min, 'second', 1)) ?? 0;
  }

  private get upperBound(): number {
    return timeToSeconds(normalizeTime(this.max, 'second', 1)) ?? DAY_SECONDS - 1;
  }

  private optionId(seconds: number): string {
    return `${this.listId}-slot-${seconds}`;
  }

  private get track(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.track') ?? null;
  }

  private buildSlots(): TimeSlot[] {
    const step = this.stepSeconds;
    const lower = this.lowerBound;
    const upper = this.upperBound;
    const start = Math.ceil(lower / step) * step;
    const slots: TimeSlot[] = [];
    const locale = this.resolvedLocale;
    const format = this.resolvedHourFormat;

    let formatter: Intl.DateTimeFormat | null = null;
    if (this.precision !== 'hour') {
      try {
        formatter = new Intl.DateTimeFormat(locale, {
          hour: 'numeric',
          minute: '2-digit',
          second: this.precision === 'second' ? '2-digit' : undefined,
          hour12: format === '12',
          timeZone: 'UTC',
        });
      } catch {
        formatter = null;
      }
    }

    for (let seconds = start; seconds <= upper && seconds < DAY_SECONDS; seconds += step) {
      let label: string;
      if (this.precision === 'hour') {
        label = formatHourLabel(Math.floor(seconds / 3600) % 24, format, locale);
      } else if (formatter) {
        const date = new Date(Date.UTC(2000, 0, 1, 0, 0, seconds));
        label = formatter.format(date);
      } else {
        label = formatTimeFromSeconds(seconds, this.precision);
      }

      slots.push({
        seconds,
        value: formatTimeFromSeconds(seconds, this.precision),
        label,
        disabled: seconds < lower || seconds > upper,
        hourStart: seconds % 3600 === 0,
      });
    }

    return slots;
  }

  /** The canonical value for the current precision and step. */
  get resolvedValue(): string {
    return this.normalizedValue;
  }

  override focus(options?: FocusOptions): void {
    const apply = (): void => {
      this.track?.focus(options);
      this.scrollSelectedIntoView();
    };
    if (this.track) apply();
    else void this.updateComplete.then(apply);
  }

  override blur(): void {
    this.track?.blur();
  }

  protected override updated(_changed: PropertyValues<this>): void {
    super.updated?.(_changed);
    this.scrollSelectedIntoView();
  }

  private scrollSelectedIntoView(): void {
    const selected = this.renderRoot?.querySelector<HTMLElement>('[aria-selected="true"]');
    selected?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  private selectSeconds(seconds: number): void {
    const next = formatTimeFromSeconds(seconds, this.precision);
    if (next === this.value) return;

    this.value = next;
    this.emit('lm-change', { value: next });
  }

  private readonly handleMouseDown = (event: MouseEvent): void => {
    event.preventDefault();
  };

  private readonly handleOptionClick = (event: MouseEvent, seconds: number): void => {
    event.stopPropagation();
    this.selectSeconds(seconds);
    this.focus();
    void this.updateComplete.then(() => this.scrollSelectedIntoView());
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const slots = this.buildSlots();
    if (!slots.length) return;

    const selected = slots.findIndex((slot) => slot.seconds === this.selectedSeconds);
    let index = selected >= 0 ? selected : 0;
    const move = (direction: number): void => {
      let next = index + direction;
      while (next >= 0 && next < slots.length && slots[next]?.disabled) next += direction;
      if (next < 0 || next >= slots.length) return;
      index = next;
      const slot = slots[index];
      if (slot) this.selectSeconds(slot.seconds);
      void this.updateComplete.then(() => {
        this.focus();
        this.scrollSelectedIntoView();
      });
    };

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        event.stopPropagation();
        move(1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        event.stopPropagation();
        move(-1);
        break;
      case 'PageDown':
        event.preventDefault();
        event.stopPropagation();
        move(Math.max(1, Math.round(3600 / this.stepSeconds)));
        break;
      case 'PageUp':
        event.preventDefault();
        event.stopPropagation();
        move(-Math.max(1, Math.round(3600 / this.stepSeconds)));
        break;
      case 'Home': {
        event.preventDefault();
        event.stopPropagation();
        const first = slots.find((slot) => !slot.disabled);
        if (first) this.selectSeconds(first.seconds);
        void this.updateComplete.then(() => this.focus());
        break;
      }
      case 'End': {
        event.preventDefault();
        event.stopPropagation();
        const last = [...slots].reverse().find((slot) => !slot.disabled);
        if (last) this.selectSeconds(last.seconds);
        void this.updateComplete.then(() => this.focus());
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
    const slots = this.buildSlots();
    const selectedSeconds = this.selectedSeconds;
    const activeSeconds = slots.some((slot) => slot.seconds === selectedSeconds)
      ? selectedSeconds
      : slots[0]?.seconds;
    const baseLabel = this.label || msg('Time', { id: 'timeList.label' });

    return html`
      <div part="base" class="base" role="group" aria-label=${baseLabel}>
        <lm-scrollbar part="strip" class="strip" .focusable=${false}>
          <div
            part="track"
            class="track"
            role="listbox"
            aria-label=${baseLabel}
            aria-orientation="horizontal"
            aria-activedescendant=${activeSeconds !== undefined ? this.optionId(activeSeconds) : nothing}
            tabindex="0"
            @keydown=${this.handleKeydown}
          >
            ${slots.map(
              (slot) => html`
                <button
                  part="option"
                  class="option ${slot.hourStart ? 'hour-start' : ''}"
                  id=${this.optionId(slot.seconds)}
                  type="button"
                  role="option"
                  tabindex="-1"
                  aria-selected=${selectedSeconds === slot.seconds ? 'true' : 'false'}
                  aria-disabled=${slot.disabled ? 'true' : nothing}
                  data-value=${slot.value}
                  data-seconds=${slot.seconds}
                  @mousedown=${this.handleMouseDown}
                  @click=${(event: MouseEvent) => this.handleOptionClick(event, slot.seconds)}
                >
                  ${slot.label}
                </button>
              `,
            )}
          </div>
        </lm-scrollbar>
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
