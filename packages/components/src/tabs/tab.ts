import { html } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { tabStyles } from './tabs.styles.js';

/**
 * A tab trigger inside `lm-tabs`.
 *
 * The host is the focusable tab element. `lm-tabs` owns the roving tabindex,
 * selection and `aria-controls` wiring; this element only renders the label and
 * reflects its state.
 *
 * @summary Tab trigger with label and selected/disabled states.
 *
 * @customElement lm-tab
 *
 * @slot - Tab label.
 *
 * @part base - The tab surface.
 *
 * @cssprop --lm-tab-padding - Tab padding.
 * @cssprop --lm-tab-color - Tab text color.
 * @cssprop --lm-tab-selected-color - Selected tab color.
 * @cssprop --lm-tab-indicator - Selected indicator color.
 */
export class LmTab extends LumbreElement {
  static styles = tabStyles;

  static properties = {
    name: { type: String, reflect: true },
    selected: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    controls: { type: String },
  };

  /** Identifier matched with an `lm-tab-panel` name. */
  declare name: string;
  /** Whether the tab is selected. */
  declare selected: boolean;
  /** Prevents selection and focus navigation. */
  declare disabled: boolean;
  /** ID of the controlled panel, managed by `lm-tabs`. */
  declare controls: string;

  constructor() {
    super();
    this.name = '';
    this.selected = false;
    this.disabled = false;
    this.controls = '';
  }

  protected override updated(): void {
    this.setAttribute('role', 'tab');
    this.setAttribute('aria-selected', this.selected ? 'true' : 'false');
    this.tabIndex = this.selected && !this.disabled ? 0 : -1;
    if (this.controls) this.setAttribute('aria-controls', this.controls);
    else this.removeAttribute('aria-controls');
    if (this.disabled) this.setAttribute('aria-disabled', 'true');
    else this.removeAttribute('aria-disabled');
  }

  protected render() {
    return html`<span part="base" class="base"><slot></slot></span>`;
  }
}

defineElement('lm-tab', LmTab);

declare global {
  interface HTMLElementTagNameMap {
    'lm-tab': LmTab;
  }
}
