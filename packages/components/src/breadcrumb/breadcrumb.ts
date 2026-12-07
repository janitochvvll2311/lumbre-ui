import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { breadcrumbStyles } from './breadcrumb.styles.js';

/**
 * A navigation trail for the current page position.
 *
 * The default slot takes `lm-breadcrumb-item` children. The container renders
 * a labelled navigation landmark and an ordered list; each item supplies its
 * own separator and link semantics.
 *
 * @summary Accessible breadcrumb navigation landmark.
 *
 * @customElement lm-breadcrumb
 *
 * @slot - `lm-breadcrumb-item` elements.
 *
 * @part nav - The navigation landmark.
 * @part list - The ordered list.
 *
 * @cssprop --lm-breadcrumb-gap - Space between items.
 * @cssprop --lm-breadcrumb-separator-color - Separator color.
 * @cssprop --lm-breadcrumb-link-color - Link color.
 * @cssprop --lm-breadcrumb-current-color - Current page color.
 */
export class LmBreadcrumb extends LumbreElement {
  static styles = breadcrumbStyles;

  static properties = {
    label: { type: String },
  };

  /** Accessible name for the navigation landmark. */
  declare label: string;

  constructor() {
    super();
    this.label = '';
    enableLocaleUpdates(this);
  }

  protected render() {
    return html`
      <nav
        part="nav"
        class="nav"
        aria-label=${this.label || msg('Breadcrumb', { id: 'breadcrumb.label' })}
      >
        <div part="list" class="list" role="list">
          <slot></slot>
        </div>
      </nav>
    `;
  }
}

defineElement('lm-breadcrumb', LmBreadcrumb);

declare global {
  interface HTMLElementTagNameMap {
    'lm-breadcrumb': LmBreadcrumb;
  }
}
