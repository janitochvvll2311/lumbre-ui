import { html, nothing, type PropertyValues } from 'lit';
import { createId, defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, getLocale, msg } from '@lumbre-ui/core/i18n';
import '../scrollbar/scrollbar.js';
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

/**
 * A presentational time zone selector with keyboard typeahead.
 *
 * The list owns the IANA zone catalog, localized labels, offsets at an instant
 * and the roving listbox focus. It emits the chosen zone but does not render an
 * input, overlay or form state; pair it with `lm-timezone-picker` for that.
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
    const source =
      this.zones.length > 0
        ? this.zones
        : [...availableTimeZones()].sort((a, b) =>
            formatTimeZoneLabel(a, this.labelFormat).localeCompare(
              formatTimeZoneLabel(b, this.labelFormat),
            ),
          );
    return [...new Set(source.filter(isValidTimeZone))];
  }

  private get options(): TimeZoneOption[] {
    return this.catalog.map((zone) => ({
      zone,
      label: formatTimeZoneLabel(zone, this.labelFormat),
      offset: formatTimeZoneOffset(zone, this.offsetAt, this.resolvedLocale),
    }));
  }

  private get selectedIndex(): number {
    return this.options.findIndex((option) => option.zone === this.value);
  }

  private get activeIndex(): number {
    return this.activeIndexFor(this.options);
  }

  private activeIndexFor(options: TimeZoneOption[]): number {
    if (options.length === 0) return -1;
    if (
      this.focusedIndex !== null &&
      this.focusedIndex >= 0 &&
      this.focusedIndex < options.length
    ) {
      return this.focusedIndex;
    }
    const selected = options.findIndex((option) => option.zone === this.value);
    return selected >= 0 ? selected : 0;
  }

  private optionId(index: number): string {
    return `${this.listId}-option-${index}`;
  }

  private get track(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.track') ?? null;
  }

  override focus(options?: FocusOptions): void {
    const apply = (): void => {
      if (this.focusedIndex === null) {
        const selected = this.selectedIndex;
        this.focusedIndex = selected >= 0 ? selected : 0;
        void this.updateComplete.then(() => this.scrollFocusedIntoView());
      }
      this.track?.focus(options);
      this.scrollFocusedIntoView();
    };
    if (this.track) apply();
    else void this.updateComplete.then(apply);
  }

  override blur(): void {
    this.track?.blur();
  }

  override disconnectedCallback(): void {
    window.clearTimeout(this.searchTimer);
    super.disconnectedCallback();
  }

  protected override updated(_changed: PropertyValues<this>): void {
    super.updated?.(_changed);
    this.scrollFocusedIntoView();
  }

  private scrollFocusedIntoView(): void {
    const index = this.activeIndex;
    if (index < 0) return;
    this.renderRoot
      .querySelector<HTMLElement>(`[data-index="${index}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  private setFocused(index: number): void {
    const count = this.options.length;
    if (count === 0) return;
    this.focusedIndex = Math.max(0, Math.min(index, count - 1));
    void this.updateComplete.then(() => this.scrollFocusedIntoView());
  }

  private activate(index: number): void {
    const option = this.options[index];
    if (!option) return;
    this.focusedIndex = index;
    this.emit('lm-change', { value: option.zone });
  }

  private findMatch(query: string, from: number): number {
    const options = this.options;
    if (options.length === 0) return -1;
    const locale = this.resolvedLocale;
    for (let offset = 1; offset <= options.length; offset += 1) {
      const index = (from + offset) % options.length;
      const option = options[index];
      if (
        option &&
        matchesTimeZoneQuery(option.zone, query, locale, this.offsetAt, this.labelFormat)
      ) {
        return index;
      }
    }
    return -1;
  }

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const options = this.options;
    const count = options.length;
    if (count === 0) return;
    const current = this.activeIndexFor(options);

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
        this.setFocused(count - 1);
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
    void this.updateComplete.then(() => this.scrollFocusedIntoView());
  };

  private readonly handleOptionMouseDown = (event: MouseEvent): void => {
    event.preventDefault();
  };

  private get emptyLabel(): string {
    return msg('No time zones', { id: 'timezoneList.empty' });
  }

  protected render() {
    const options = this.options;
    const activeIndex = this.activeIndexFor(options);
    const selected = this.value;
    const label = this.label || msg('Time zone', { id: 'timezoneList.label' });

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
            @keydown=${this.handleKeydown}
          >
            ${
              options.length === 0
                ? html`<div part="empty" class="empty">${this.emptyLabel}</div>`
                : options.map(
                    (option, index) => html`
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
                  )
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
