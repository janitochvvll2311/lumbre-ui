import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import '../scrollbar/scrollbar.js';
import { tableStyles } from './table.styles.js';

export type TableAlign = 'start' | 'center' | 'end';
export type TableSortDirection = 'asc' | 'desc' | '';

export interface TableColumn {
  /** Value key in each row. */
  key: string;
  /** Header label. */
  label: string;
  /** Cell alignment. Defaults to start. */
  align?: TableAlign;
  /** Optional CSS width for the column. */
  width?: string;
  /** Enables the sort control in the header. */
  sortable?: boolean;
  /** Custom cell renderer. */
  render?: (value: unknown, row: TableRow, index: number) => unknown;
}

export type TableRow = Record<string, unknown> & { id?: string | number };

/**
 * A semantic data table with sortable column headers.
 *
 * Sorting is controlled: clicking a sortable header emits `lm-sort`; the host
 * updates `sort-key` and `sort-direction` and the row order.
 *
 * @summary Semantic data table.
 *
 * @customElement lm-table
 *
 * @slot empty - Content shown when there are no rows.
 *
 * @part scroll - The themed scroll container.
 * @part table - The table element.
 * @part head - The header row.
 * @part body - The body.
 * @part row - A body row.
 * @part cell - A body cell.
 * @part header-cell - A header cell.
 * @part empty - The empty state cell.
 *
 * @fires lm-sort - Emitted when a sortable header is activated. `detail` has `key` and `direction`.
 */
export class LmTable extends LumbreElement {
  static styles = tableStyles;

  static properties = {
    columns: { attribute: false },
    rows: { attribute: false },
    caption: { type: String },
    striped: { type: Boolean, reflect: true },
    dense: { type: Boolean, reflect: true },
    stickyHeader: { attribute: 'sticky-header', type: Boolean, reflect: true },
    emptyText: { attribute: 'empty-text', type: String },
    sortKey: { attribute: 'sort-key', type: String },
    sortDirection: { attribute: 'sort-direction', type: String },
  };

  /** Column definitions. */
  declare columns: TableColumn[];
  /** Row records. */
  declare rows: TableRow[];
  /** Optional table caption. */
  declare caption: string;
  /** Alternating row background. */
  declare striped: boolean;
  /** Reduced row padding. */
  declare dense: boolean;
  /** Keeps the header visible while scrolling. */
  declare stickyHeader: boolean;
  /** Text shown when there are no rows. */
  declare emptyText: string;
  /** Controlled sort key. */
  declare sortKey: string;
  /** Controlled sort direction. */
  declare sortDirection: TableSortDirection;

  constructor() {
    super();
    this.columns = [];
    this.rows = [];
    this.caption = '';
    this.striped = false;
    this.dense = false;
    this.stickyHeader = false;
    this.emptyText = msg('No data', { id: 'table.empty' });
    this.sortKey = '';
    this.sortDirection = '';
  }

  protected render() {
    const columns = this.columns;
    const rows = this.rows;
    return html`<lm-scrollbar
      part="scroll"
      class="scroll"
      label=${this.caption || msg('Table', { id: 'table.label' })}
    >
      <table part="table">
        ${
          this.caption
            ? html`<caption>
                ${this.caption}
              </caption>`
            : null
        }
        <thead>
          <tr part="head">
            ${repeat(
              columns,
              (column) => column.key,
              (column) => this.renderHeader(column),
            )}
          </tr>
        </thead>
        <tbody part="body">
          ${
            rows.length === 0
              ? html`<tr>
                  <td part="empty" class="empty" colspan=${Math.max(1, columns.length)}>
                    <slot name="empty">${this.emptyText}</slot>
                  </td>
                </tr>`
              : repeat(
                  rows,
                  (row, index) => row.id ?? index,
                  (row, index) => this.renderRow(row, index),
                )
          }
        </tbody>
      </table>
    </lm-scrollbar>`;
  }

  private renderHeader(column: TableColumn) {
    const sorted = this.sortKey === column.key && this.sortDirection !== '';
    const ariaSort = sorted
      ? this.sortDirection === 'asc'
        ? 'ascending'
        : 'descending'
      : column.sortable
        ? 'none'
        : undefined;
    const content = column.sortable
      ? html`<button class="sort" type="button" @click=${() => this.sort(column)}>
          ${column.label} ${sorted ? (this.sortDirection === 'asc' ? '▲' : '▼') : '↕'}
        </button>`
      : column.label;

    return html`<th
      part="header-cell"
      scope="col"
      data-align=${column.align ?? 'start'}
      style=${column.width ? `inline-size:${column.width}` : ''}
      aria-sort=${ariaSort}
    >
      ${content}
    </th>`;
  }

  private renderRow(row: TableRow, index: number) {
    return html`<tr part="row">
      ${this.columns.map((column) => {
        const value = row[column.key];
        return html`<td part="cell" data-align=${column.align ?? 'start'}>
          ${column.render ? column.render(value, row, index) : (value ?? '')}
        </td>`;
      })}
    </tr>`;
  }

  private sort(column: TableColumn): void {
    const direction: TableSortDirection =
      this.sortKey === column.key && this.sortDirection === 'asc' ? 'desc' : 'asc';
    this.emit('lm-sort', { key: column.key, direction });
  }
}

defineElement('lm-table', LmTable);

declare global {
  interface HTMLElementTagNameMap {
    'lm-table': LmTable;
  }
}
