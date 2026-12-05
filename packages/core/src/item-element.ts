import { html } from 'lit';
import { LumbreElement } from './lumbre-element.js';

/**
 * Base class for rich option-like elements.
 *
 * It provides the shared `value`, `label` and `disabled` contract and the
 * content slots. Semantic roles and selection state belong to the parent
 * component (select listbox, menu, etc.).
 */
export class LumbreItemElement extends LumbreElement {
  static properties = {
    value: { type: String, reflect: true },
    label: { type: String },
    disabled: { type: Boolean, reflect: true },
  };

  /** Value submitted or identified by the item. */
  declare value: string;
  /** Accessible name and typeahead text. Falls back to the text content. */
  declare label: string;
  /** Disables the item. */
  declare disabled: boolean;

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.disabled = false;
  }

  /** Text used for typeahead and fallback labels. */
  get text(): string {
    const text = this.label || this.textContent || '';
    return text.replace(/\s+/g, ' ').trim() || this.value;
  }

  protected render() {
    return html`<div part="base" class="base">
      <span part="media" class="media"><slot name="media"></slot></span>
      <span part="content" class="content">
        <slot name="label">${this.label}</slot>
        <slot name="description"></slot>
        <slot></slot>
      </span>
    </div>`;
  }
}
