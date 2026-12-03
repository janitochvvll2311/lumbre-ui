import { html, nothing } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { getIcon, registerIcon } from './icons.js';
import { iconStyles } from './icon.styles.js';

export type IconSize = 'sm' | 'md' | 'lg';

/**
 * Renders an inline SVG from the icon registry.
 *
 * @summary Inline icon with an accessible name or decorative semantics.
 *
 * @customElement lm-icon
 *
 * @part base - The icon wrapper.
 *
 * @cssprop --lm-icon-size - Icon width and height.
 */
export class LmIcon extends LumbreElement {
  static styles = iconStyles;

  static properties = {
    name: { type: String, reflect: true },
    size: { type: String, reflect: true },
    label: { type: String },
    flip: { type: Boolean, reflect: true },
  };

  /** Registered icon name. */
  declare name: string;
  /** Icon size. */
  declare size: IconSize;
  /** Accessible name. When omitted, the icon is decorative. */
  declare label: string;
  /** Mirrors the icon horizontally for RTL or directional use. */
  declare flip: boolean;

  constructor() {
    super();
    this.name = '';
    this.size = 'md';
    this.label = '';
    this.flip = false;
  }

  protected render() {
    const svg = getIcon(this.name);
    if (!svg) return nothing;

    return html`
      <span
        part="base"
        class="base"
        role=${this.label ? 'img' : nothing}
        aria-label=${this.label || nothing}
        aria-hidden=${this.label ? nothing : 'true'}
      >
        ${unsafeSVG(svg)}
      </span>
    `;
  }
}

defineElement('lm-icon', LmIcon);

export { registerIcon };

declare global {
  interface HTMLElementTagNameMap {
    'lm-icon': LmIcon;
  }
}
