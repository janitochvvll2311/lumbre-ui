import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { cardStyles } from './card.styles.js';

export type CardVariant = 'default' | 'elevated' | 'filled';

/**
 * A surface that groups related content.
 *
 * Use the default slot for the body and the optional `media`, `header` and
 * `footer` slots for the other regions. Cards do not add heading semantics:
 * choose the right heading level inside the slotted content.
 *
 * @summary Content surface with optional media, header and footer regions.
 *
 * @customElement lm-card
 *
 * @slot - The card body.
 * @slot media - Edge-to-edge media above the body.
 * @slot header - Title or summary above the body.
 * @slot footer - Actions or metadata below the body.
 *
 * @part base - The card surface.
 * @part media - The media region.
 * @part header - The header region.
 * @part body - The body region.
 * @part footer - The footer region.
 *
 * @cssprop --lm-card-bg - Surface background.
 * @cssprop --lm-card-border - Surface border color.
 * @cssprop --lm-card-padding - Inner padding.
 * @cssprop --lm-card-radius - Corner radius.
 * @cssprop --lm-card-shadow - Surface shadow.
 */
export class LmCard extends LumbreElement {
  static styles = cardStyles;

  static properties = {
    variant: { type: String, reflect: true },
    hasMedia: { type: Boolean, state: true },
    hasHeader: { type: Boolean, state: true },
    hasFooter: { type: Boolean, state: true },
  };

  /** Visual treatment. */
  declare variant: CardVariant;
  declare private hasMedia: boolean;
  declare private hasHeader: boolean;
  declare private hasFooter: boolean;

  constructor() {
    super();
    this.variant = 'default';
    this.hasMedia = false;
    this.hasHeader = false;
    this.hasFooter = false;
  }

  private readonly handleSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const present = slot.assignedNodes({ flatten: true }).length > 0;
    if (slot.name === 'media') this.hasMedia = present;
    else if (slot.name === 'header') this.hasHeader = present;
    else if (slot.name === 'footer') this.hasFooter = present;
  };

  protected render() {
    return html`
      <div
        part="base"
        class=${[
          'base',
          this.hasMedia ? 'has-media' : '',
          this.hasHeader ? 'has-header' : '',
          this.hasFooter ? 'has-footer' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <slot name="media" part="media" class="media" @slotchange=${this.handleSlotChange}></slot>
        <div part="header" class="header">
          <slot name="header" @slotchange=${this.handleSlotChange}></slot>
        </div>
        <div part="body" class="body"><slot></slot></div>
        <div part="footer" class="footer">
          <slot name="footer" @slotchange=${this.handleSlotChange}></slot>
        </div>
      </div>
    `;
  }
}

defineElement('lm-card', LmCard);

declare global {
  interface HTMLElementTagNameMap {
    'lm-card': LmCard;
  }
}
