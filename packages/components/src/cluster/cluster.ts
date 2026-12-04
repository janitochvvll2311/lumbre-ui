import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import type { LayoutAlign, LayoutContainer, LayoutGap, LayoutJustify } from '../layout/shared.js';
import { clusterStyles } from './cluster.styles.js';

/**
 * Groups its children in a wrapping row.
 *
 * @summary Horizontal wrapping layout for groups of inline items.
 *
 * @customElement lm-cluster
 *
 * @slot - The grouped content.
 *
 * @cssprop --lm-cluster-gap - Space between children. Defaults to the `gap` attribute.
 */
export class LmCluster extends LumbreElement {
  static styles = clusterStyles;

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
    this.align = 'center';
    this.justify = 'start';
    this.container = 'inline-size';
  }

  protected render() {
    return html`<slot></slot>`;
  }
}

defineElement('lm-cluster', LmCluster);

declare global {
  interface HTMLElementTagNameMap {
    'lm-cluster': LmCluster;
  }
}
