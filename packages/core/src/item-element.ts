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

  protected override firstUpdated(): void {
    this.syncMediaState();
  }

  protected override updated(): void {
    this.syncMediaState();
  }

  private readonly handleMediaSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    this.setMediaState(slot.assignedNodes({ flatten: true }).length > 0);
  };

  private syncMediaState(): void {
    const slot = this.renderRoot.querySelector<HTMLSlotElement>('slot[name="media"]');
    if (slot) this.setMediaState(slot.assignedNodes({ flatten: true }).length > 0);
  }

  private setMediaState(hasMedia: boolean): void {
    if (hasMedia === this.hasAttribute('has-media')) return;
    this.toggleAttribute('has-media', hasMedia);
  }

  protected render() {
    return html`<div part="base" class="base">
      <span part="media" class="media"
        ><slot name="media" @slotchange=${this.handleMediaSlotChange}></slot
      ></span>
      <span part="content" class="content">
        <slot name="label">${this.label}</slot>
        <slot name="description"></slot>
        <slot></slot>
      </span>
    </div>`;
  }
}
