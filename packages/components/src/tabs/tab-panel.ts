import { html } from 'lit';
import { defineElement, LazyContentController, LumbreElement } from '@lumbre-ui/core';
import { tabPanelStyles } from './tabs.styles.js';

/**
 * A tab panel inside `lm-tabs`.
 *
 * The host receives `role="tabpanel"`, `aria-labelledby` and `hidden` from the
 * parent. The default slot holds the panel content.
 *
 * @summary Tab panel region controlled by an `lm-tab`.
 *
 * @customElement lm-tab-panel
 *
 * @slot - Panel content.
 *
 * @part base - The panel surface.
 *
 * @cssprop --lm-tab-panel-padding - Panel padding.
 */
export class LmTabPanel extends LumbreElement {
  static styles = tabPanelStyles;

  static properties = {
    name: { type: String, reflect: true },
    selected: { type: Boolean },
    labelledBy: { type: String, attribute: 'labelled-by' },
    lazy: { type: Boolean, reflect: true },
  };

  /** Identifier matched with an `lm-tab` name. */
  declare name: string;
  /** Whether the panel is visible. */
  declare selected: boolean;
  /** ID of the associated tab, managed by `lm-tabs`. */
  declare labelledBy: string;
  /** Defers light DOM content until the panel is first selected. */
  declare lazy: boolean;

  private readonly lazyContent = new LazyContentController(this, {
    active: () => this.lazy && this.selected,
  });

  constructor() {
    super();
    this.name = '';
    this.selected = false;
    this.labelledBy = '';
    this.lazy = false;
  }

  protected override updated(): void {
    this.setAttribute('role', 'tabpanel');
    this.tabIndex = 0;
    if (this.labelledBy) this.setAttribute('aria-labelledby', this.labelledBy);
    else this.removeAttribute('aria-labelledby');
    this.toggleAttribute('hidden', !this.selected);
    if (this.lazy && this.selected) this.lazyContent.hydrate();
  }

  protected render() {
    return html`<div part="base" class="base"><slot></slot></div>`;
  }
}

defineElement('lm-tab-panel', LmTabPanel);

declare global {
  interface HTMLElementTagNameMap {
    'lm-tab-panel': LmTabPanel;
  }
}
