import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { dividerStyles } from './divider.styles.js';

/**
 * A separator between groups of content.
 *
 * Horizontal by default; set `vertical` for a divider between inline items.
 * Use `decorative` when the line is purely visual and should be hidden from
 * assistive technology.
 *
 * @summary Horizontal or vertical separator with an optional decorative mode.
 *
 * @customElement lm-divider
 *
 * @part base - The separator line.
 *
 * @cssprop --lm-divider-color - Line color.
 * @cssprop --lm-divider-thickness - Line thickness.
 * @cssprop --lm-divider-length - Minimum length of a vertical divider.
 */
export class LmDivider extends LumbreElement {
  static styles = dividerStyles;

  static properties = {
    vertical: { type: Boolean, reflect: true },
    decorative: { type: Boolean, reflect: true },
  };

  /** Renders a vertical divider between inline items. */
  declare vertical: boolean;
  /** Hides the separator from assistive technology. */
  declare decorative: boolean;

  constructor() {
    super();
    this.vertical = false;
    this.decorative = false;
  }

  protected override updated(): void {
    this.setAttribute('role', this.decorative ? 'presentation' : 'separator');
    if (this.decorative) {
      this.removeAttribute('aria-orientation');
    } else {
      this.setAttribute('aria-orientation', this.vertical ? 'vertical' : 'horizontal');
    }
  }

  protected render() {
    return html`<div part="base" class="base"></div>`;
  }
}

defineElement('lm-divider', LmDivider);

declare global {
  interface HTMLElementTagNameMap {
    'lm-divider': LmDivider;
  }
}
