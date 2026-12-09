import { html, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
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

    if (!changed.has('multiple') || this.multiple) return;
    const [first, ...rest] = this.items.filter((item) => item.open);
    for (const item of rest) item.open = first ? false : item.open;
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
    if (this.multiple) return;
    const detail = (event as CustomEvent<{ open: boolean }>).detail;
    if (!detail.open) return;
    const opened = event
      .composedPath()
      .find(
        (node): node is LmDetails =>
          node instanceof HTMLElement &&
          node.localName === 'lm-details' &&
          node.parentElement === this,
      );
    if (!opened) return;
    for (const item of this.items) {
      if (item !== opened && item.open) item.open = false;
    }
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const current = event
      .composedPath()
      .find(
        (node): node is LmDetails =>
          node instanceof HTMLElement &&
          node.localName === 'lm-details' &&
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
    next?.focusSummary();
  };
}

defineElement('lm-accordion', LmAccordion);

declare global {
  interface HTMLElementTagNameMap {
    'lm-accordion': LmAccordion;
  }
}
