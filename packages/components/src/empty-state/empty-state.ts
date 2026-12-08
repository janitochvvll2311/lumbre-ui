import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { emptyStateStyles } from './empty-state.styles.js';

/**
 * A centered empty-state message with optional icon and actions.
 *
 * @summary Empty-state placeholder.
 *
 * @customElement lm-empty-state
 *
 * @slot - Additional content.
 * @slot icon - Leading icon.
 * @slot heading - Replaces the heading.
 * @slot description - Replaces the description.
 * @slot actions - Action buttons.
 *
 * @part base - The centered container.
 * @part icon - Icon wrapper.
 * @part heading - Heading.
 * @part description - Description.
 * @part actions - Action wrapper.
 */
export class LmEmptyState extends LumbreElement {
  static styles = emptyStateStyles;

  static properties = {
    heading: { type: String },
    description: { type: String },
    compact: { type: Boolean, reflect: true },
  };

  /** Main message. */
  declare heading: string;
  /** Supporting message. */
  declare description: string;
  /** Reduces vertical padding. */
  declare compact: boolean;

  constructor() {
    super();
    this.heading = '';
    this.description = '';
    this.compact = false;
  }

  protected render() {
    return html`<div part="base" class="base">
      <div part="icon" class="icon"><slot name="icon"></slot></div>
      <h3 part="heading" class="heading"><slot name="heading">${this.heading}</slot></h3>
      <p part="description" class="description">
        <slot name="description">${this.description}</slot>
      </p>
      <div part="actions" class="actions"><slot name="actions"></slot></div>
      <slot></slot>
    </div>`;
  }
}

defineElement('lm-empty-state', LmEmptyState);

declare global {
  interface HTMLElementTagNameMap {
    'lm-empty-state': LmEmptyState;
  }
}
