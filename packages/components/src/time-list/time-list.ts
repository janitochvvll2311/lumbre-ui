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
  hourStart: boolean;
}

interface VisibleSlot {
  index: number;
  slot: TimeSlot;
}

const DAY_SECONDS = 86400;
const DEFAULT_ROW_HEIGHT = 38;
const WINDOW_SIZE = 48;

/**
 * A presentational time selector rendered as a virtualized vertical strip.
 *
 * The list owns the time grid, step filtering, min/max bounds, keyboard
 * navigation and a window of rendered slots. It emits the chosen local time in
 * `HH:mm` or `HH:mm:ss` format but does not render an input, popover or form
 * state; pair it with `lm-time-picker` for that.
 *
 * @summary Accessible vertical strip of time steps.
 *
 * @customElement lm-time-list
 *
 * @part base - The list wrapper.
 * @part strip - The vertical scroll container.
 * @part track - The focusable option track.
 * @part window - The rendered option window.
 * @part option - A time option.
 *
 * @cssprop --lm-time-list-option-size - Minimum option height.
 * @cssprop --lm-time-list-max-block - Maximum strip height before scroll.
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
  private windowStart = 0;
  private rowHeight = DEFAULT_ROW_HEIGHT;
  private viewport: HTMLElement | null = null;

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

  private get gridStart(): number {
    return Math.ceil(this.lowerBound / this.stepSeconds) * this.stepSeconds;
  }

  private get totalSlots(): number {
    const end = this.upperBound;
    const start = this.gridStart;
    if (end < start || start >= DAY_SECONDS) return 0;
    return Math.floor((end - start) / this.stepSeconds) + 1;
  }

  private get selectedIndex(): number {
    const index = Math.round((this.selectedSeconds - this.gridStart) / this.stepSeconds);
    return this.clampIndex(index);
  }

  private get maxWindowStart(): number {
    return Math.max(0, this.totalSlots - WINDOW_SIZE);
  }

  private clampIndex(index: number): number {
    return Math.max(0, Math.min(index, Math.max(0, this.totalSlots - 1)));
  }

  private optionId(index: number): string {
    return `${this.listId}-slot-${index}`;
  }

  private get track(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.track') ?? null;
  }

  private createFormatter(): Intl.DateTimeFormat | null {
    if (this.precision === 'hour') return null;
    try {
      return new Intl.DateTimeFormat(this.resolvedLocale, {
        hour: 'numeric',
        minute: '2-digit',
        second: this.precision === 'second' ? '2-digit' : undefined,
        hour12: this.resolvedHourFormat === '12',
        timeZone: 'UTC',
      });
    } catch {
      return null;
    }
  }

  private slotAt(index: number, formatter: Intl.DateTimeFormat | null): TimeSlot | null {
    if (index < 0 || index >= this.totalSlots) return null;
    const seconds = this.gridStart + index * this.stepSeconds;
    let label: string;
    if (this.precision === 'hour') {
      label = formatHourLabel(
        Math.floor(seconds / 3600) % 24,
        this.resolvedHourFormat,
        this.resolvedLocale,
      );
    } else if (formatter) {
      label = formatter.format(new Date(Date.UTC(2000, 0, 1, 0, 0, seconds)));
    } else {
      label = formatTimeFromSeconds(seconds, this.precision);
    }

    return {
      seconds,
      value: formatTimeFromSeconds(seconds, this.precision),
      label,
      hourStart: seconds % 3600 === 0,
    };
  }

  private visibleSlots(): VisibleSlot[] {
    const total = this.totalSlots;
    if (total === 0) return [];

    const start = Math.max(0, Math.min(this.windowStart, this.maxWindowStart));
    const end = Math.min(total, start + WINDOW_SIZE);
    const formatter = this.createFormatter();
    const slots: VisibleSlot[] = [];
    for (let index = start; index < end; index += 1) {
      const slot = this.slotAt(index, formatter);
      if (slot) slots.push({ index, slot });
    }
    return slots;
  }

  private alignWindow(index: number): void {
    const start = index - Math.floor(WINDOW_SIZE / 2);
    this.windowStart = Math.max(0, Math.min(start, this.maxWindowStart));
  }

  /** The canonical value for the current precision and step. */
  get resolvedValue(): string {
    return this.normalizedValue;
  }

  override focus(options?: FocusOptions): void {
    this.alignWindow(this.selectedIndex);
    this.requestUpdate();
    void this.updateComplete.then(() => {
      this.track?.focus(options);
      this.scrollToSelected();
    });
  }

  override blur(): void {
    this.track?.blur();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate?.(changed);
    if (
      changed.has('value') ||
      changed.has('step') ||
      changed.has('precision') ||
      changed.has('min') ||
      changed.has('max')
    ) {
      this.alignWindow(this.selectedIndex);
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated?.(changed);
    this.ensureViewport();

    const option = this.renderRoot?.querySelector<HTMLElement>('.option');
    const measured = option ? Math.round(option.getBoundingClientRect().height) + 2 : 0;
    if (measured > 0 && measured !== this.rowHeight) {
      this.rowHeight = measured;
      this.requestUpdate();
    }

    if (changed.has('value')) this.scrollToSelected();
  }

  private ensureViewport(): void {
    const scrollbar = this.renderRoot?.querySelector('lm-scrollbar');
    const viewport = scrollbar?.shadowRoot?.querySelector<HTMLElement>('[part="viewport"]') ?? null;
    if (viewport === this.viewport) return;

    this.viewport?.removeEventListener('scroll', this.handleScroll);
    this.viewport = viewport;
    this.viewport?.addEventListener('scroll', this.handleScroll, { passive: true });
  }

  private readonly handleScroll = (): void => {
    if (!this.viewport) return;
    const first = Math.floor(this.viewport.scrollTop / this.rowHeight);
    const start = Math.max(0, Math.min(first - 4, this.maxWindowStart));
    if (start !== this.windowStart) {
      this.windowStart = start;
      this.requestUpdate();
    }
  };

  private scrollToSelected(): void {
    const viewport = this.viewport;
    if (!viewport) return;
    const index = this.selectedIndex;
    const top = index * this.rowHeight - viewport.clientHeight / 2 + this.rowHeight / 2;
    viewport.scrollTop = Math.max(0, top);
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

  private readonly handleOptionClick = (event: MouseEvent, index: number): void => {
    event.stopPropagation();
    const slot = this.slotAt(index, this.createFormatter());
    if (!slot) return;
    this.selectSeconds(slot.seconds);
    this.focus();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const total = this.totalSlots;
    if (total === 0) return;

    const current = this.selectedIndex;
    const move = (delta: number): void => {
      const next = this.clampIndex(current + delta);
      const slot = this.slotAt(next, this.createFormatter());
      if (!slot) return;
      this.selectSeconds(slot.seconds);
      void this.updateComplete.then(() => this.focus());
    };

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        event.stopPropagation();
        move(1);
        break;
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
      case 'Home':
        event.preventDefault();
        event.stopPropagation();
        move(-total);
        break;
      case 'End':
        event.preventDefault();
        event.stopPropagation();
        move(total);
        break;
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
    const slots = this.visibleSlots();
    const total = this.totalSlots;
    const selectedIndex = this.selectedIndex;
    const activeIndex = total > 0 ? selectedIndex : -1;
    const baseLabel = this.label || msg('Time', { id: 'timeList.label' });
    const trackHeight = Math.max(0, total * this.rowHeight);
    const windowTop = this.windowStart * this.rowHeight;

    return html`
      <div part="base" class="base" role="group" aria-label=${baseLabel}>
        <lm-scrollbar part="strip" class="strip" .focusable=${false}>
          <div
            part="track"
            class="track"
            role="listbox"
            aria-label=${baseLabel}
            aria-orientation="vertical"
            aria-activedescendant=${activeIndex >= 0 ? this.optionId(activeIndex) : nothing}
            tabindex="0"
            style=${`block-size: ${trackHeight}px`}
            @keydown=${this.handleKeydown}
          >
            <div part="window" class="window" style=${`inset-block-start: ${windowTop}px`}>
              ${slots.map(
                ({ index, slot }) => html`
                  <button
                    part="option"
                    class="option ${slot.hourStart ? 'hour-start' : ''}"
                    id=${this.optionId(index)}
                    data-index=${index}
                    data-value=${slot.value}
                    data-seconds=${slot.seconds}
                    type="button"
                    role="option"
                    tabindex="-1"
                    aria-selected=${selectedIndex === index ? 'true' : 'false'}
                    @mousedown=${this.handleMouseDown}
                    @click=${(event: MouseEvent) => this.handleOptionClick(event, index)}
                  >
                    ${slot.label}
                  </button>
                `,
              )}
            </div>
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
