import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { paginationStyles } from './pagination.styles.js';

export type PaginationItem = number | 'ellipsis';

export interface PaginationChangeDetail {
  /** New page, 1-based. */
  page: number;
  /** Page before the change. */
  previousPage: number;
}

/**
 * Page navigation for lists and tables.
 *
 * Pages are 1-based. The control renders boundary pages, siblings around the
 * current page and ellipses for gaps. Buttons are native, so keyboard and
 * assistive technology support comes from the platform.
 *
 * @summary Accessible pagination with boundary pages, siblings and ellipses.
 *
 * @customElement lm-pagination
 *
 * @part nav - The navigation landmark.
 * @part list - The ordered list.
 * @part item - Each list item.
 * @part button - Page buttons.
 * @part current - The current page button.
 * @part prev - Previous page button.
 * @part next - Next page button.
 * @part ellipsis - Truncation indicator.
 *
 * @cssprop --lm-pagination-gap - Space between page controls.
 * @cssprop --lm-pagination-size - Minimum control size.
 * @cssprop --lm-pagination-bg - Control background.
 * @cssprop --lm-pagination-color - Control text color.
 * @cssprop --lm-pagination-current-bg - Current page background.
 * @cssprop --lm-pagination-current-color - Current page text color.
 *
 * @fires lm-change - Emitted when the page changes. `detail` has `page` and `previousPage`.
 */
export class LmPagination extends LumbreElement {
  static styles = paginationStyles;

  static properties = {
    page: { type: Number, reflect: true },
    total: { type: Number, reflect: true },
    siblings: { type: Number },
    boundary: { type: Number },
    disabled: { type: Boolean, reflect: true },
    label: { type: String },
  };

  /** Current page, 1-based. */
  declare page: number;
  /** Total number of pages. */
  declare total: number;
  /** Pages shown on each side of the current page. */
  declare siblings: number;
  /** Pages shown at each boundary. */
  declare boundary: number;
  /** Disables every control. */
  declare disabled: boolean;
  /** Accessible name for the navigation landmark. */
  declare label: string;

  constructor() {
    super();
    this.page = 1;
    this.total = 1;
    this.siblings = 1;
    this.boundary = 1;
    this.disabled = false;
    this.label = '';
    enableLocaleUpdates(this);
  }

  /** Pages to render, with `ellipsis` markers for gaps. */
  get items(): PaginationItem[] {
    const total = this.maxPage;
    const page = this.currentPage;
    const siblings = Math.max(0, Math.floor(Number(this.siblings) || 0));
    const boundary = Math.max(0, Math.floor(Number(this.boundary) || 0));
    const pages = new Set<number>();

    for (let index = 1; index <= Math.min(boundary, total); index += 1) pages.add(index);
    for (let index = Math.max(1, total - boundary + 1); index <= total; index += 1) {
      pages.add(index);
    }
    for (
      let index = Math.max(1, page - siblings);
      index <= Math.min(total, page + siblings);
      index += 1
    ) {
      pages.add(index);
    }

    const sorted = [...pages].sort((a, b) => a - b);
    const result: PaginationItem[] = [];
    for (const value of sorted) {
      const previous = result[result.length - 1];
      if (typeof previous === 'number' && value - previous > 1) result.push('ellipsis');
      result.push(value);
    }
    return result;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has('page') && !changed.has('total')) return;
    const page = this.currentPage;
    if (page !== this.page) this.page = page;
  }

  private get maxPage(): number {
    return Math.max(1, Math.floor(Number(this.total) || 1));
  }

  private get currentPage(): number {
    const page = Math.floor(Number(this.page) || 1);
    return Math.min(Math.max(1, page), this.maxPage);
  }

  private setPage(page: number): void {
    if (this.disabled) return;
    const next = Math.min(Math.max(1, page), this.maxPage);
    if (next === this.currentPage) return;
    const previousPage = this.currentPage;
    this.page = next;
    this.emit('lm-change', { page: next, previousPage });
  }

  private renderButton(item: PaginationItem) {
    if (item === 'ellipsis') {
      return html`<li part="item" class="item">
        <span part="ellipsis" class="ellipsis" aria-hidden="true">…</span>
      </li>`;
    }

    const current = item === this.currentPage;
    return html`<li part="item" class="item">
      <button
        part=${current ? 'button current' : 'button'}
        class=${current ? 'button current' : 'button'}
        type="button"
        ?disabled=${this.disabled}
        aria-current=${current ? 'page' : nothing}
        @click=${() => this.setPage(item)}
      >
        ${item}
      </button>
    </li>`;
  }

  protected render() {
    const page = this.currentPage;
    const label = this.label || msg('Pagination', { id: 'pagination.label' });
    return html`
      <nav part="nav" class="nav" aria-label=${label}>
        <ol part="list" class="list">
          <li part="item" class="item">
            <button
              part="prev"
              class="nav-button"
              type="button"
              aria-label=${msg('Previous page', { id: 'pagination.previous' })}
              ?disabled=${this.disabled || page <= 1}
              @click=${() => this.setPage(page - 1)}
            >
              ‹
            </button>
          </li>
          ${this.items.map((item) => this.renderButton(item))}
          <li part="item" class="item">
            <button
              part="next"
              class="nav-button"
              type="button"
              aria-label=${msg('Next page', { id: 'pagination.next' })}
              ?disabled=${this.disabled || page >= this.maxPage}
              @click=${() => this.setPage(page + 1)}
            >
              ›
            </button>
          </li>
        </ol>
      </nav>
    `;
  }
}

defineElement('lm-pagination', LmPagination);

declare global {
  interface HTMLElementTagNameMap {
    'lm-pagination': LmPagination;
  }
}
