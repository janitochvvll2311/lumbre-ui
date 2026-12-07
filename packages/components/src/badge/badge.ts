import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { badgeStyles } from './badge.styles.js';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
export type BadgeVariant = 'solid' | 'soft' | 'outline';
export type BadgeSize = 'sm' | 'md' | 'lg';

/**
 * A compact label for status, counts or categories.
 *
 * The default slot holds the badge content. Badges are not interactive; use a
 * button or link when the label needs an action.
 *
 * @summary Compact status or category label with tones and variants.
 *
 * @customElement lm-badge
 *
 * @slot - The badge content.
 *
 * @part base - The badge container.
 *
 * @cssprop --lm-badge-bg - Background color.
 * @cssprop --lm-badge-color - Text color.
 * @cssprop --lm-badge-border - Border color.
 * @cssprop --lm-badge-radius - Corner radius.
 */
export class LmBadge extends LumbreElement {
  static styles = badgeStyles;

  static properties = {
    tone: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    pill: { type: Boolean, reflect: true },
  };

  /** Semantic color. */
  declare tone: BadgeTone;
  /** Visual treatment. */
  declare variant: BadgeVariant;
  /** Badge size. */
  declare size: BadgeSize;
  /** Uses a fully rounded shape. */
  declare pill: boolean;

  constructor() {
    super();
    this.tone = 'neutral';
    this.variant = 'soft';
    this.size = 'md';
    this.pill = false;
  }

  protected render() {
    return html`<span part="base" class="base"><slot></slot></span>`;
  }
}

defineElement('lm-badge', LmBadge);

declare global {
  interface HTMLElementTagNameMap {
    'lm-badge': LmBadge;
  }
}
