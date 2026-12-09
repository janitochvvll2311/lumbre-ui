import { html, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { breadcrumbStyles } from './breadcrumb.styles.js';
import type { LmBreadcrumbItem } from './breadcrumb-item.js';

/**
 * A navigation trail for the current page position.
 *
 * The default slot takes `lm-breadcrumb-item` children. The container
 * coordinates the trail: it marks the first item, applies the default
 * separator and can mark the last item as the current page.
 *
 * @summary Accessible breadcrumb navigation landmark.
 *
 * @customElement lm-breadcrumb
 *
 * @slot - `lm-breadcrumb-item` elements.
 *
 * @part nav - The navigation landmark.
 * @part list - The ordered list.
 *
 * @cssprop --lm-breadcrumb-gap - Space between items.
 * @cssprop --lm-breadcrumb-separator-color - Separator color.
 * @cssprop --lm-breadcrumb-link-color - Link color.
 * @cssprop --lm-breadcrumb-current-color - Current page color.
 */
export class LmBreadcrumb extends LumbreElement {
  static styles = breadcrumbStyles;

  static properties = {
    label: { type: String },
    separator: { type: String },
    autoCurrent: { attribute: 'auto-current', type: Boolean, reflect: true },
  };

  /** Accessible name for the navigation landmark. */
  declare label: string;
  /** Default separator applied to items without an explicit one. */
  declare separator: string;
  /** Marks the last item as current when no item declares `current`. */
  declare autoCurrent: boolean;

  private autoCurrentItem: LmBreadcrumbItem | null = null;

  constructor() {
    super();
    this.label = '';
    this.separator = '›';
    this.autoCurrent = true;
    enableLocaleUpdates(this);
  }

  /** Direct breadcrumb items, in DOM order. */
  get items(): LmBreadcrumbItem[] {
    return Array.from(this.children ?? []).filter(
      (child): child is LmBreadcrumbItem => child.localName === 'lm-breadcrumb-item',
    );
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.sync();
  }

  protected render() {
    return html`
      <nav
        part="nav"
        class="nav"
        aria-label=${this.label || msg('Breadcrumb', { id: 'breadcrumb.label' })}
      >
        <div part="list" class="list" role="list">
          <slot @slotchange=${this.handleSlotChange}></slot>
        </div>
      </nav>
    `;
  }

  private sync(): void {
    const items = this.items;

    if (this.autoCurrent) {
      const explicit = items.find((item) => item.current && item !== this.autoCurrentItem);
      if (explicit) {
        if (this.autoCurrentItem && this.autoCurrentItem !== explicit) {
          this.autoCurrentItem.current = false;
        }
        this.autoCurrentItem = null;
      } else {
        const last = items[items.length - 1];
        if (last) {
          if (this.autoCurrentItem && this.autoCurrentItem !== last) {
            this.autoCurrentItem.current = false;
          }
          last.current = true;
          this.autoCurrentItem = last;
        }
      }
    } else if (this.autoCurrentItem) {
      this.autoCurrentItem.current = false;
      this.autoCurrentItem = null;
    }

    for (const [index, item] of items.entries()) {
      item.first = index === 0;
      if (!item.hasAttribute('separator')) item.separator = this.separator;
    }
  }

  private readonly handleSlotChange = (): void => {
    this.requestUpdate();
  };
}

defineElement('lm-breadcrumb', LmBreadcrumb);

declare global {
  interface HTMLElementTagNameMap {
    'lm-breadcrumb': LmBreadcrumb;
  }
}
