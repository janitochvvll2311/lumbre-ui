import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import type { LayoutAlign, LayoutContainer, LayoutGap } from '../layout/shared.js';
import { gridStyles } from './grid.styles.js';

/**
 * Lays out its children in an auto-fitting or fixed-column grid.
 *
 * @summary Responsive grid that fits as many columns as the container allows.
 *
 * @customElement lm-grid
 *
 * @slot - The grid items.
 *
 * @cssprop --lm-grid-min - Minimum column width for the auto-fitting grid.
 * @cssprop --lm-grid-columns - Fixed column count. Overrides the auto-fitting grid.
 * @cssprop --lm-grid-gap - Space between items. Defaults to the `gap` attribute.
 */
export class LmGrid extends LumbreElement {
  static styles = gridStyles;

  static properties = {
    gap: { type: String, reflect: true },
    align: { type: String, reflect: true },
    container: { type: String, reflect: true },
    columns: { type: Number, reflect: true },
    min: { type: String },
  };

  /** Space between items. */
  declare gap: LayoutGap;
  /** Cross-axis alignment of the items. */
  declare align: LayoutAlign;
  /** Size-container behavior for descendants. */
  declare container: LayoutContainer;
  /** Fixed number of columns. Omit or set `0` to auto-fit by `min`. */
  declare columns?: number;
  /** Minimum column width used by the auto-fitting grid. */
  declare min?: string;

  private appliedMin?: string;
  private appliedColumns?: string;

  constructor() {
    super();
    this.gap = 'md';
    this.align = 'stretch';
    this.container = 'inline-size';
  }

  protected override updated(): void {
    this.appliedMin = this.syncCustomProperty('--lm-grid-min', this.min, this.appliedMin);

    const columns = Number(this.columns);
    this.appliedColumns = this.syncCustomProperty(
      '--lm-grid-columns',
      Number.isInteger(columns) && columns > 0 ? String(columns) : undefined,
      this.appliedColumns,
    );
  }

  private syncCustomProperty(
    name: string,
    value: string | undefined,
    applied: string | undefined,
  ): string | undefined {
    const next = value?.trim();
    if (next) {
      this.style.setProperty(name, next);
      return next;
    }

    // Only remove values written by this component, so inline custom
    // properties authored by the consumer survive the first update.
    if (applied !== undefined && this.style.getPropertyValue(name).trim() === applied) {
      this.style.removeProperty(name);
    }
    return undefined;
  }

  protected render() {
    return html`<slot></slot>`;
  }
}

defineElement('lm-grid', LmGrid);

declare global {
  interface HTMLElementTagNameMap {
    'lm-grid': LmGrid;
  }
}
