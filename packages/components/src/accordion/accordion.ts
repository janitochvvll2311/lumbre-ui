import { html, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { accordionStyles } from './accordion.styles.js';
import type { LmAccordionItem } from './accordion-item.js';

/**
 * A set of collapsible `lm-accordion-item` panels.
 *
 * Single mode opens one item at a time; set `multiple` to allow several.
 * Arrow keys, Home and End move focus between enabled headers.
 *
 * @summary Single or multiple accordion with keyboard navigation.
 *
 * @customElement lm-accordion
 *
 * @slot - `lm-accordion-item` elements.
 *
 * @part base - The accordion wrapper.
 *
 * @cssprop --lm-accordion-border - Divider color.
 */
export class LmAccordion extends LumbreElement {
  static styles = accordionStyles;

  static properties = {
    multiple: { type: Boolean, reflect: true },
  };

  /** Allows more than one open item. */
  declare multiple: boolean;

  constructor() {
    super();
    this.multiple = false;
  }

  /** Direct accordion items, in DOM order. */
  get items(): LmAccordionItem[] {
    return Array.from(this.children).filter(
      (child): child is LmAccordionItem => child.localName === 'lm-accordion-item',
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('lm-open', this.handleItemOpen);
    this.addEventListener('keydown', this.handleKeydown);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('lm-open', this.handleItemOpen);
    this.removeEventListener('keydown', this.handleKeydown);
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (!changed.has('multiple') || this.multiple) return;
    const [first, ...rest] = this.items.filter((item) => item.open);
    for (const item of rest) item.open = first ? false : item.open;
  }

  protected render() {
    return html`<div part="base" class="base"><slot></slot></div>`;
  }

  private readonly handleItemOpen = (event: Event): void => {
    if (this.multiple) return;
    const path = event.composedPath();
    const opened = path.find(
      (node): node is LmAccordionItem =>
        node instanceof HTMLElement &&
        node.localName === 'lm-accordion-item' &&
        node.parentElement === this,
    );
    if (!opened) return;
    for (const item of this.items) {
      if (item !== opened && item.open) item.open = false;
    }
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const path = event.composedPath();
    const current = path.find(
      (node): node is LmAccordionItem =>
        node instanceof HTMLElement &&
        node.localName === 'lm-accordion-item' &&
        node.parentElement === this,
    );
    if (!current) return;

    const items = this.items.filter((item) => !item.disabled);
    if (items.length === 0) return;
    const index = items.indexOf(current);
    if (index < 0) return;

    event.preventDefault();
    const next =
      event.key === 'Home'
        ? items[0]
        : event.key === 'End'
          ? items[items.length - 1]
          : event.key === 'ArrowDown'
            ? items[(index + 1) % items.length]
            : items[(index - 1 + items.length) % items.length];
    next?.focusHeader();
  };
}

defineElement('lm-accordion', LmAccordion);

declare global {
  interface HTMLElementTagNameMap {
    'lm-accordion': LmAccordion;
  }
}
