import { html, type PropertyValues } from 'lit';
import { defineElement, DisclosureGroupController, LumbreElement } from '@lumbre-ui/core';
import { accordionStyles } from './accordion.styles.js';
import type { LmDetails } from '../details/details.js';
import '../details/details.js';

/**
 * A set of collapsible `lm-details` disclosures.
 *
 * Single mode opens one detail at a time; set `multiple` to allow several.
 * Arrow keys, Home and End move focus between enabled summaries.
 *
 * @summary Single or multiple disclosure group with keyboard navigation.
 *
 * @customElement lm-accordion
 *
 * @slot - `lm-details` elements.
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

  private readonly group = new DisclosureGroupController<LmDetails>({
    items: () => this.items,
    single: () => !this.multiple,
    isOpen: (item) => item.open,
    setOpen: (item, open) => {
      item.open = open;
    },
    isDisabled: (item) => item.disabled,
    focus: (item) => item.focusSummary(),
  });

  constructor() {
    super();
    this.multiple = false;
  }

  /** Direct details children, in DOM order. */
  get items(): LmDetails[] {
    return Array.from(this.children ?? []).filter(
      (child): child is LmDetails => child.localName === 'lm-details',
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('lm-toggle', this.handleToggle);
    this.addEventListener('keydown', this.handleKeydown);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('lm-toggle', this.handleToggle);
    this.removeEventListener('keydown', this.handleKeydown);
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.sync();
    this.group.sync();
  }

  protected render() {
    return html`<div part="base" class="base"><slot></slot></div>`;
  }

  private sync(): void {
    const items = this.items;
    for (const [index, item] of items.entries()) {
      item.toggleAttribute('last', index === items.length - 1);
    }
  }

  private readonly handleToggle = (event: Event): void => {
    const detail = (event as CustomEvent<{ open: boolean }>).detail;
    if (!detail) return;
    const item = this.itemFromEvent(event);
    if (!item) return;
    this.group.request(item, detail.open);
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    this.group.handleKeydown(event, this.itemFromEvent(event));
  };

  private itemFromEvent(event: Event): LmDetails | null {
    const item = event
      .composedPath()
      .find(
        (node): node is LmDetails =>
          node instanceof HTMLElement &&
          node.localName === 'lm-details' &&
          node.parentElement === this,
      );
    return item ?? null;
  }
}

defineElement('lm-accordion', LmAccordion);

declare global {
  interface HTMLElementTagNameMap {
    'lm-accordion': LmAccordion;
  }
}
