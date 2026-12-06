import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { spinnerStyles } from './spinner.styles.js';

export type SpinnerSize = 'sm' | 'md' | 'lg';

/**
 * A loading indicator with a status role.
 *
 * @summary Accessible loading spinner.
 *
 * @customElement lm-spinner
 *
 * @part base - The spinning element.
 *
 * @cssprop --lm-spinner-size - Spinner width and height.
 */
export class LmSpinner extends LumbreElement {
  static styles = spinnerStyles;

  static properties = {
    size: { type: String, reflect: true },
    label: { type: String },
  };

  /** Spinner size. */
  declare size: SpinnerSize;
  /** Accessible loading message. */
  declare label: string;

  constructor() {
    super();
    this.size = 'md';
    this.label = '';
    enableLocaleUpdates(this);
  }

  protected render() {
    const label = this.label || msg('Loading', { id: 'spinner.loading' });
    return html`<span part="base" class="base" role="status" aria-label=${label}></span>`;
  }
}

defineElement('lm-spinner', LmSpinner);

declare global {
  interface HTMLElementTagNameMap {
    'lm-spinner': LmSpinner;
  }
}
