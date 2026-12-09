import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import type { LayoutAlign, LayoutContainer, LayoutGap, LayoutJustify } from '../layout/shared.js';
import { columnStyles } from './column.styles.js';

/**
 * Lays out its children in a vertical column with a consistent gap.
 *
 * @summary Vertical flow layout with token-based spacing and alignment.
 *
 * @customElement lm-column
 *
 * @slot - The column content.
 *
 * @cssprop --lm-column-gap - Space between children. Defaults to the `gap` attribute.
 */
export class LmColumn extends LumbreElement {
  static styles = columnStyles;

  static properties = {
    gap: { type: String, reflect: true },
    align: { type: String, reflect: true },
    justify: { type: String, reflect: true },
    container: { type: String, reflect: true },
  };

  /** Space between children. */
  declare gap: LayoutGap;
  /** Cross-axis alignment of the children. */
  declare align: LayoutAlign;
  /** Main-axis distribution of the children. */
  declare justify: LayoutJustify;
  /** Size-container behavior for descendants. */
  declare container: LayoutContainer;

  constructor() {
    super();
    this.gap = 'md';
    this.align = 'stretch';
    this.justify = 'start';
    this.container = 'inline-size';
  }

  protected render() {
    return html`<slot></slot>`;
  }
}

defineElement('lm-column', LmColumn);

declare global {
  interface HTMLElementTagNameMap {
    'lm-column': LmColumn;
  }
}
