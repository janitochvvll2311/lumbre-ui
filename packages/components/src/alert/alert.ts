import { html, nothing } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { alertStyles } from './alert.styles.js';

export type AlertTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

/**
 * An inline message with semantic tones, optional actions and dismissal.
 *
 * @summary Inline alert or banner.
 *
 * @customElement lm-alert
 *
 * @slot - Alert body.
 * @slot icon - Leading icon.
 * @slot heading - Replaces the heading.
 * @slot actions - Action buttons.
 *
 * @part base - The alert surface.
 * @part icon - Icon wrapper.
 * @part content - Content wrapper.
 * @part heading - Heading.
 * @part body - Body slot wrapper.
 * @part actions - Actions wrapper.
 * @part close - Dismiss button.
 *
 * @fires lm-close - Emitted after the alert is dismissed.
 */
export class LmAlert extends LumbreElement {
  static styles = alertStyles;

  static properties = {
    tone: { type: String, reflect: true },
    heading: { type: String },
    dismissible: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
  };

  /** Semantic tone. */
  declare tone: AlertTone;
  /** Optional heading. */
  declare heading: string;
  /** Shows the dismiss button. */
  declare dismissible: boolean;
  /** Whether the alert is visible. */
  declare open: boolean;

  constructor() {
    super();
    this.tone = 'neutral';
    this.heading = '';
    this.dismissible = false;
    this.open = true;
  }

  /** Hides the alert and emits `lm-close`. */
  close(): void {
    if (!this.open) return;
    this.open = false;
    this.emit('lm-close');
  }

  protected render() {
    return html`<div
      part="base"
      class="base"
      role=${this.tone === 'danger' || this.tone === 'warning' ? 'alert' : 'status'}
    >
      <span part="icon" class="icon"><slot name="icon"></slot></span>
      <div part="content" class="content">
        <p part="heading" class="heading"><slot name="heading">${this.heading}</slot></p>
        <div part="body" class="body"><slot></slot></div>
        <div part="actions" class="actions"><slot name="actions"></slot></div>
      </div>
      ${
        this.dismissible
          ? html`<button
              part="close"
              class="close"
              type="button"
              aria-label=${msg('Dismiss', { id: 'alert.dismiss' })}
              @click=${this.close}
            >
              ×
            </button>`
          : nothing
      }
    </div>`;
  }
}

defineElement('lm-alert', LmAlert);

declare global {
  interface HTMLElementTagNameMap {
    'lm-alert': LmAlert;
  }
}
