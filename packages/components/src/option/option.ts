import { defineElement, LumbreItemElement } from '@lumbre-ui/core';
import { optionStyles } from './option.styles.js';

/**
 * A rich option for `lm-select`, `lm-list` and other listbox components.
 *
 * The default slot accepts arbitrary content. The named slots are optional
 * semantic hints for the common media + label + description layout. Selection
 * state is managed by the parent component.
 *
 * @summary Rich selectable option with arbitrary content.
 *
 * @customElement lm-option
 *
 * @slot - Arbitrary option content.
 * @slot media - Optional visual content such as an avatar or icon.
 * @slot label - Primary text.
 * @slot description - Secondary text.
 *
 * @part base - The item row.
 * @part media - The media wrapper.
 * @part content - The label and description wrapper.
 *
 * @cssprop --lm-option-min-block - Minimum row height (2.25rem by default).
 * @cssprop --lm-option-gap - Space between media and content.
 * @cssprop --lm-option-label-color - Primary text color.
 * @cssprop --lm-option-description-color - Secondary text color.
 */
export class LmOption extends LumbreItemElement {
  static styles = optionStyles;

  static properties = {
    ...LumbreItemElement.properties,
    selected: { type: Boolean, reflect: true },
  };

  /** Whether the option is selected. Managed by the parent listbox. */
  declare selected: boolean;

  constructor() {
    super();
    this.selected = false;
  }
}

defineElement('lm-option', LmOption);

declare global {
  interface HTMLElementTagNameMap {
    'lm-option': LmOption;
  }
}
