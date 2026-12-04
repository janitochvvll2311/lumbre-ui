import { html } from 'lit';
import { defineElement, LumbreElement, ViewportController } from '@lumbre-ui/core';
import type { LayoutContainer, LayoutGap } from '../layout/shared.js';
import { pageGridStyles } from './page-grid.styles.js';

/**
 * Lays out a page in 12 columns on desktop, 8 on tablet and 4 on mobile.
 *
 * Direct children span the full width by default. Use `data-span` on a child
 * to occupy columns; the span is clamped to the current mode.
 *
 * @summary Twelve-column page grid driven by the inherited viewport mode.
 *
 * @customElement lm-page-grid
 *
 * @slot - Page sections.
 *
 * @cssprop --lm-page-columns - Column count override. Defaults to 12/8/4 by mode.
 * @cssprop --lm-page-grid-gap - Space between rows and columns.
 */
export class LmPageGrid extends LumbreElement {
  static styles = pageGridStyles;

  static properties = {
    gap: { type: String, reflect: true },
    container: { type: String, reflect: true },
  };

  /** Space between rows and columns. Defaults to the mode spacing. */
  declare gap?: LayoutGap;
  /** Size-container behavior for descendants. */
  declare container: LayoutContainer;

  constructor() {
    super();
    this.container = 'inline-size';
    new ViewportController(this, { reflect: true });
  }

  protected render() {
    return html`<slot></slot>`;
  }
}

defineElement('lm-page-grid', LmPageGrid);

declare global {
  interface HTMLElementTagNameMap {
    'lm-page-grid': LmPageGrid;
  }
}
