import { html, nothing } from 'lit';
import { defineElement, LumbreItemElement } from '@lumbre-ui/core';
import { commandItemStyles } from './command-palette.styles.js';

/**
 * An item inside `lm-command-palette`.
 *
 * It inherits the shared `value`, `label` and `disabled` contract plus
 * `keywords` for extra search terms and `shortcut` for a keyboard hint.
 *
 * @summary Command palette item with search keywords and shortcut hint.
 *
 * @customElement lm-command-item
 *
 * @slot - Additional content.
 * @slot media - Leading media.
 * @slot label - Item label.
 * @slot description - Secondary text.
 *
 * @part base - The item surface.
 * @part media - Leading media wrapper.
 * @part content - Text content wrapper.
 * @part label - Label wrapper.
 * @part description - Description wrapper.
 * @part shortcut - Keyboard shortcut hint.
 */
export class LmCommandItem extends LumbreItemElement {
  static styles = commandItemStyles;

  static properties = {
    ...LumbreItemElement.properties,
    keywords: { type: String },
    shortcut: { type: String },
    active: { type: Boolean, reflect: true },
  };

  /** Extra search terms that are not shown. */
  declare keywords: string;
  /** Keyboard shortcut hint, for example `⌘K`. */
  declare shortcut: string;
  /** Whether the item is the active option. Managed by the palette. */
  declare active: boolean;

  constructor() {
    super();
    this.keywords = '';
    this.shortcut = '';
    this.active = false;
  }

  /** Text used by the palette to match the current query. */
  get searchText(): string {
    return `${this.label} ${this.keywords} ${this.textContent ?? ''}`.replace(/\s+/g, ' ').trim();
  }

  protected override render() {
    return html`<div part="base" class="base">
      <span part="media" class="media"><slot name="media"></slot></span>
      <span part="content" class="content">
        <span part="label" class="label"><slot name="label">${this.label}</slot></span>
        <span part="description" class="description"><slot name="description"></slot></span>
        <slot></slot>
      </span>
      ${this.shortcut ? html`<kbd part="shortcut" class="shortcut">${this.shortcut}</kbd>` : nothing}
    </div>`;
  }
}

defineElement('lm-command-item', LmCommandItem);

declare global {
  interface HTMLElementTagNameMap {
    'lm-command-item': LmCommandItem;
  }
}
