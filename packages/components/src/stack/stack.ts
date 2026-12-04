import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import type { LayoutAlign, LayoutContainer, LayoutGap, LayoutJustify } from '../layout/shared.js';
import { stackStyles } from './stack.styles.js';

/**
 * Stacks its children vertically with a consistent gap.
 *
 * @summary Vertical flow layout with token-based spacing and alignment.
 *
 * @customElement lm-stack
 *
 * @slot - The stacked content.
 *
 * @cssprop --lm-stack-gap - Space between children. Defaults to the `gap` attribute.
 */
export class LmStack extends LumbreElement {
  static styles = stackStyles;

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

defineElement('lm-stack', LmStack);

declare global {
  interface HTMLElementTagNameMap {
    'lm-stack': LmStack;
  }
}
