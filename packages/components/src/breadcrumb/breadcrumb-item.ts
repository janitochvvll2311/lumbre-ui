import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { breadcrumbItemStyles } from './breadcrumb.styles.js';

/**
 * One step in an `lm-breadcrumb` trail.
 *
 * Set `href` for a navigable ancestor or `current` for the page the user is on.
 * Without either, the label renders as plain text. The separator is hidden on
 * the first item automatically.
 *
 * @summary Breadcrumb step with a link, current-page state and separator.
 *
 * @customElement lm-breadcrumb-item
 *
 * @slot - Step label.
 *
 * @part separator - The separator before the step.
 * @part link - The link, current-page label or plain text wrapper.
 *
 * @cssprop --lm-breadcrumb-separator-color - Separator color.
 * @cssprop --lm-breadcrumb-link-color - Link color.
 * @cssprop --lm-breadcrumb-current-color - Current page color.
 */
export class LmBreadcrumbItem extends LumbreElement {
  static styles = breadcrumbItemStyles;

  static properties = {
    href: { type: String },
    current: { type: Boolean, reflect: true },
    separator: { type: String },
    first: { type: Boolean, reflect: true },
  };

  /** Destination for an ancestor step. */
  declare href: string;
  /** Marks the step as the current page. */
  declare current: boolean;
  /** Separator rendered before the step. */
  declare separator: string;
  /** Whether this is the first step. Managed by `lm-breadcrumb`. */
  declare first: boolean;

  constructor() {
    super();
    this.href = '';
    this.current = false;
    this.separator = '›';
    this.first = false;
  }

  protected override updated(): void {
    this.setAttribute('role', 'listitem');
  }

  protected render() {
    const content = this.current
      ? html`<span part="link" class="link current" aria-current="page"><slot></slot></span>`
      : this.href
        ? html`<a part="link" class="link" href=${this.href}><slot></slot></a>`
        : html`<span part="link" class="link"><slot></slot></span>`;

    return html`
      <span part="separator" class="separator" aria-hidden="true">${this.separator}</span>
      ${content}
    `;
  }
}

defineElement('lm-breadcrumb-item', LmBreadcrumbItem);

declare global {
  interface HTMLElementTagNameMap {
    'lm-breadcrumb-item': LmBreadcrumbItem;
  }
}
