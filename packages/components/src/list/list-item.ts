import { defineElement, LumbreItemElement } from '@lumbre-ui/core';
import { listItemStyles } from './list.styles.js';

/**
 * An item inside `lm-list`.
 *
 * It inherits the shared `value`, `label` and `disabled` contract from
 * `LumbreItemElement` plus the `media`, `label`, `description` and default
 * slots.
 *
 * @summary List item with selection state.
 *
 * @customElement lm-list-item
 *
 * @slot - Item content.
 * @slot media - Leading media.
 * @slot label - Item label.
 * @slot description - Secondary text.
 *
 * @part base - The item surface.
 * @part media - Leading media wrapper.
 * @part content - Text content wrapper.
 */
export class LmListItem extends LumbreItemElement {
  static styles = listItemStyles;

  static properties = {
    ...LumbreItemElement.properties,
    selected: { type: Boolean, reflect: true },
  };

  /** Whether the item is selected. Managed by `lm-list`. */
  declare selected: boolean;

  constructor() {
    super();
    this.selected = false;
  }
}

defineElement('lm-list-item', LmListItem);

declare global {
  interface HTMLElementTagNameMap {
    'lm-list-item': LmListItem;
  }
}
