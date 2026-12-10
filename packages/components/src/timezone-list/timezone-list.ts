import { html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { createId, defineElement, LumbreElement, VirtualWindowWatcher } from '@lumbre-ui/core';
import { enableLocaleUpdates, getLocale, msg } from '@lumbre-ui/core/i18n';
import '../scrollbar/scrollbar.js';
import type { LmScrollbar } from '../scrollbar/scrollbar.js';
import { timezoneListStyles } from './timezone-list.styles.js';
import {
  availableTimeZones,
  formatTimeZoneLabel,
  formatTimeZoneOffset,
  isValidTimeZone,
  matchesTimeZoneQuery,
  type TimeZoneLabelFormat,
} from './timezone-utils.js';

interface TimeZoneOption {
  zone: string;
  label: string;
  offset: string;
}

interface VisibleTimeZone {
  index: number;
  option: TimeZoneOption;
}

const DEFAULT_ROW_HEIGHT = 38;
const WINDOW_SIZE = 20;

/**
 * A presentational time zone selector with keyboard typeahead.
 *
 * The list owns the IANA zone catalog, localized labels, offsets at an instant
 * and the roving listbox focus. Only a window of options is rendered; scrolling
 * and typeahead still work across the full catalog. It emits the chosen zone
 * but does not render an input, overlay or form state; pair it with
 * `lm-timezone-picker` for that.
 *
 * Typing letters moves the focused option to the first matching city, region,
 * identifier or offset without showing a search field.
 *
 * @summary Accessible IANA time zone list with typeahead.
 *
 * @customElement lm-timezone-list
 *
 * @part base - The list wrapper.
 * @part strip - The scroll container.
 * @part track - The focusable option track.
 * @part window - The rendered option window.
 * @part option - A time zone option.
 * @part label - The zone label.
 * @part offset - The zone offset.
 * @part empty - The empty message.
 *
 * @cssprop --lm-timezone-list-max-block - Maximum list height before scrolling.
 * @cssprop --lm-timezone-list-option-size - Minimum option height.
 *
 * @fires lm-change - Emitted when the user activates a zone. `detail.value` is an IANA identifier.
 */
export class LmTimeZoneList extends LumbreElement {
  static styles = timezoneListStyles;

  static properties = {
    value: { type: String },
    zones: { type: Array },
    locale: { type: String },
    offsetAt: { attribute: 'offset-at', type: String },
    showOffset: { attribute: 'show-offset', type: Boolean },
    labelFormat: { attribute: 'label-format', type: String },
    label: { type: String },
  };

  /** Selected IANA time zone. */
  declare value: string;
  /** Optional allowlist, kept in the provided order. */
  declare zones: string[];
  /** BCP 47 locale override. */
  declare locale: string;
  /** Instant used to calculate offsets and DST. */
  declare offsetAt: string;
  /** Shows the offset next to each zone. */
  declare showOffset: boolean;
  /** Zone label format. */
  declare labelFormat: TimeZoneLabelFormat;
  /** Accessible name for the listbox. */
  declare label: string;

  private readonly listId = createId('lm-timezone-list');
  private focusedIndex: number | null = null;
  private searchBuffer = '';
  private searchTimer = 0;
  private rowHeight = DEFAULT_ROW_HEIGHT;
  private initialized = false;
  private catalogCache: string[] | null = null;
  private catalogKey = '';
  private readonly window = new VirtualWindowWatcher({
    count: () => this.total,
    rowHeight: () => this.rowHeight,
    windowSize: WINDOW_SIZE,
    scrollElement: () => this.scrollViewport,
    onChange: () => this.requestUpdate(),
  });

  constructor() {
    super();
    this.value = '';
    this.zones = [];
    this.locale = '';
    this.offsetAt = '';
    this.showOffset = true;
    this.labelFormat = 'full';
    this.label = '';
    enableLocaleUpdates(this, () => this.requestUpdate());
  }

  private get resolvedLocale(): string {
    return this.locale || getLocale();
  }

  private get catalog(): string[] {
    const key = `${this.zones.join('\u0000')}|${this.labelFormat}`;
    if (this.catalogCache && this.catalogKey === key) return this.catalogCache;

    const source =
      this.zones.length > 0
        ? this.zones
        : [...availableTimeZones()].sort((a, b) =>
            formatTimeZoneLabel(a, this.labelFormat).localeCompare(
              formatTimeZoneLabel(b, this.labelFormat),
            ),
          );
    this.catalogCache = [...new Set(source.filter(isValidTimeZone))];
    this.catalogKey = key;
    return this.catalogCache;
  }

  private get total(): number {
    return this.catalog.length;
  }

  private get selectedIndex(): number {
    return this.catalog.indexOf(this.value);
  }

  private optionAt(index: number): TimeZoneOption | null {
    const zone = this.catalog[index];
    if (!zone) return null;
    return {
      zone,
      label: formatTimeZoneLabel(zone, this.labelFormat),
      offset: formatTimeZoneOffset(zone, this.offsetAt, this.resolvedLocale),
    };
  }

  private visibleOptions(): VisibleTimeZone[] {
    const total = this.total;
    if (total === 0) return [];

    const start = this.window.startIndex;
    const end = this.window.endIndex;
    const options: VisibleTimeZone[] = [];
    for (let index = start; index < end; index += 1) {
      const option = this.optionAt(index);
      if (option) options.push({ index, option });
    }
    return options;
  }

  private activeIndexFor(total: number): number {
    if (total === 0) return -1;
    if (this.focusedIndex !== null && this.focusedIndex >= 0 && this.focusedIndex < total) {
      return this.focusedIndex;
    }
    const selected = this.selectedIndex;
    return selected >= 0 ? selected : 0;
  }

  private get activeIndex(): number {
    return this.activeIndexFor(this.total);
  }

  private optionId(index: number): string {
    return `${this.listId}-option-${index}`;
  }

  private get track(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.track') ?? null;
  }

  private get scrollViewport(): HTMLElement | null {
    const scrollbar = this.renderRoot?.querySelector('lm-scrollbar');
    return scrollbar?.shadowRoot?.querySelector<HTMLElement>('[part="viewport"]') ?? null;
  }

  override focus(options?: FocusOptions): void {
    this.window.alignTo(Math.max(0, this.activeIndex));
    this.requestUpdate();
    void this.updateComplete.then(() => {
      this.track?.focus(options);
      this.window.scrollToIndex(this.activeIndex);
    });
  }

  override blur(): void {
    this.track?.blur();
  }

  override disconnectedCallback(): void {
    window.clearTimeout(this.searchTimer);
    this.window.destroy();
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate?.(changed);
    if (
      !this.initialized ||
      changed.has('value') ||
      changed.has('zones') ||
      changed.has('labelFormat') ||
      changed.has('locale')
    ) {
      this.window.alignTo(Math.max(0, this.activeIndex));
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated?.(changed);
    this.window.refresh();

    const option = this.renderRoot?.querySelector<HTMLElement>('.option');
    const measured = option ? Math.round(option.getBoundingClientRect().height) + 2 : 0;
    if (measured > 0 && measured !== this.rowHeight) {
      this.rowHeight = measured;
      this.requestUpdate();
    }

    // The nested scrollbar owns the viewport and may finish its own first
    // render after this component. Wait for it before the initial scroll,
    // otherwise the window stays centered on the selected zone while the
    // viewport remains at the top and the list looks empty.
    const shouldScroll =
      !this.initialized ||
      changed.has('value') ||
      changed.has('zones') ||
      changed.has('labelFormat') ||
      changed.has('locale');
    if (!shouldScroll) return;

    const scrollToActive = (): void => {
      if (!this.isConnected) return;
      this.window.refresh();
      if (!this.scrollViewport) return;
      this.window.scrollToIndex(this.activeIndex);
      this.initialized = true;
    };

    const scrollbar = this.renderRoot?.querySelector<LmScrollbar>('lm-scrollbar');
    const startScroll = (): void => {
      // Run once immediately and again on the next frame. The nested viewport
      // may not have its final scroll height during the first layout pass, so
      // an early scroll gets clamped to a much smaller offset.
      scrollToActive();
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(scrollToActive);
    };

    if (scrollbar) void scrollbar.updateComplete.then(startScroll);
    else startScroll();
  }

  private setFocused(index: number): void {
    if (this.total === 0) return;
    this.focusedIndex = Math.max(0, Math.min(index, this.total - 1));
    this.window.alignTo(this.focusedIndex);
    this.requestUpdate();
    void this.updateComplete.then(() => this.window.scrollToIndex(this.focusedIndex ?? 0));
  }

  private activate(index: number): void {
    const option = this.optionAt(index);
    if (!option) return;
    this.focusedIndex = index;
    this.emit('lm-change', { value: option.zone });
  }

  private findMatch(query: string, from: number): number {
    const total = this.total;
    if (total === 0) return -1;
    const locale = this.resolvedLocale;
    for (let offset = 1; offset <= total; offset += 1) {
      const index = (from + offset) % total;
      const zone = this.catalog[index];
      if (zone && matchesTimeZoneQuery(zone, query, locale, this.offsetAt, this.labelFormat)) {
        return index;
      }
    }
    return -1;
  }

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const total = this.total;
    if (total === 0) return;
    const current = this.activeIndexFor(total);

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.setFocused(current + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.setFocused(current - 1);
        break;
      case 'Home':
        event.preventDefault();
        this.setFocused(0);
        break;
      case 'End':
        event.preventDefault();
        this.setFocused(total - 1);
        break;
      case 'PageDown':
        event.preventDefault();
        this.setFocused(current + 10);
        break;
      case 'PageUp':
        event.preventDefault();
        this.setFocused(current - 10);
        break;
      case 'Enter':
        event.preventDefault();
        if (current >= 0) this.activate(current);
        break;
      default:
        if (
          event.key.length === 1 &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.isComposing
        ) {
          event.preventDefault();
          this.searchBuffer += event.key;
          window.clearTimeout(this.searchTimer);
          this.searchTimer = window.setTimeout(() => {
            this.searchBuffer = '';
          }, 700);
          const match = this.findMatch(this.searchBuffer, current);
          if (match >= 0) this.setFocused(match);
        }
        break;
    }
  };

  private readonly handleOptionClick = (index: number): void => {
    this.activate(index);
    this.focus();
  };

  private readonly handleOptionMouseDown = (event: MouseEvent): void => {
    event.preventDefault();
  };

  private get emptyLabel(): string {
    return msg('No time zones', { id: 'timezoneList.empty' });
  }

  protected render() {
    const total = this.total;
    const options = this.visibleOptions();
    const activeIndex = this.activeIndexFor(total);
    const selected = this.value;
    const label = this.label || msg('Time zone', { id: 'timezoneList.label' });
    const trackHeight = this.window.trackSize;
    const windowTop = this.window.startIndex * this.rowHeight;

    return html`
      <div part="base" class="base" role="group" aria-label=${label}>
        <lm-scrollbar part="strip" class="strip" .focusable=${false}>
          <div
            part="track"
            class="track"
            role="listbox"
            aria-label=${label}
            aria-orientation="vertical"
            aria-activedescendant=${activeIndex >= 0 ? this.optionId(activeIndex) : nothing}
            tabindex="0"
            style=${`block-size: ${trackHeight}px`}
            @keydown=${this.handleKeydown}
          >
            ${
              total === 0
                ? html`<div part="empty" class="empty">${this.emptyLabel}</div>`
                : html`<div
                    part="window"
                    class="window"
                    style=${`inset-block-start: ${windowTop}px`}
                  >
                    ${repeat(
                      options,
                      ({ option }) => option.zone,
                      ({ index, option }) => html`
                        <button
                          part="option"
                          class="option"
                          id=${this.optionId(index)}
                          data-index=${index}
                          data-zone=${option.zone}
                          type="button"
                          role="option"
                          tabindex="-1"
                          aria-selected=${option.zone === selected ? 'true' : 'false'}
                          data-focused=${index === activeIndex ? '' : nothing}
                          @mousedown=${this.handleOptionMouseDown}
                          @click=${() => this.handleOptionClick(index)}
                        >
                          <span part="label" class="label">${option.label}</span>
                          ${
                            this.showOffset && option.offset
                              ? html`<span part="offset" class="offset">${option.offset}</span>`
                              : nothing
                          }
                        </button>
                      `,
                    )}
                  </div>`
            }
          </div>
        </lm-scrollbar>
      </div>
    `;
  }
}

defineElement('lm-timezone-list', LmTimeZoneList);

declare global {
  interface HTMLElementTagNameMap {
    'lm-timezone-list': LmTimeZoneList;
  }
}
