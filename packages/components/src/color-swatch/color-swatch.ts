import { html, nothing } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { normalizeColor } from './color-utils.js';
import { colorSwatchStyles } from './color-swatch.styles.js';

export type ColorSwatchSize = 'sm' | 'md' | 'lg';

/**
 * A presentational color chip with an optional label and selected state.
 *
 * The swatch renders a checkerboard behind translucent colors and never owns
 * interaction; wrap it in a button when it needs to be selectable.
 *
 * @summary Visual color chip with transparency support.
 *
 * @customElement lm-color-swatch
 *
 * @part swatch - The color chip.
 * @part check - The selected indicator.
 *
 * @cssprop --lm-colorswatch-size - Chip size.
 * @cssprop --lm-colorswatch-radius - Chip radius.
 */
export class LmColorSwatch extends LumbreElement {
  static styles = colorSwatchStyles;

  static properties = {
    color: { type: String },
    label: { type: String },
    selected: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    size: { type: String, reflect: true },
  };

  /** CSS color shown by the chip. */
  declare color: string;
  /** Accessible label. When empty the chip is hidden from assistive technology. */
  declare label: string;
  /** Whether the chip shows a selected indicator. */
  declare selected: boolean;
  /** Dims the chip and marks it unavailable. */
  declare disabled: boolean;
  /** Chip size. */
  declare size: ColorSwatchSize;

  constructor() {
    super();
    this.color = '';
    this.label = '';
    this.selected = false;
    this.disabled = false;
    this.size = 'md';
  }

  protected render() {
    const color = normalizeColor(this.color, true) || 'transparent';

    return html`
      <span
        part="swatch"
        class="swatch"
        style=${`--lm-colorswatch-color: ${color}`}
        role=${this.label ? 'img' : nothing}
        aria-label=${this.label || nothing}
        aria-disabled=${this.disabled ? 'true' : nothing}
        aria-hidden=${this.label ? nothing : 'true'}
      >
        ${this.selected ? html`<span part="check" class="check" aria-hidden="true">✓</span>` : nothing}
      </span>
    `;
  }
}

defineElement('lm-color-swatch', LmColorSwatch);

declare global {
  interface HTMLElementTagNameMap {
    'lm-color-swatch': LmColorSwatch;
  }
}
