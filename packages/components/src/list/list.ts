import { html, type PropertyValues } from 'lit';
import { defineElement, ItemCollectionController, LumbreElement } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { listStyles } from './list.styles.js';
import type { LmListItem } from './list-item.js';
import './list-item.js';

export type ListSelectionMode = 'none' | 'single' | 'multiple';

/**
 * A vertical list of `lm-list-item` elements with optional selection and roving
 * focus.
 *
 * @summary Selectable list with keyboard navigation.
 *
 * @customElement lm-list
 *
 * @slot - `lm-list-item` elements.
 *
 * @part base - The list container.
 *
 * @cssprop --lm-list-item-min-height - Minimum item height.
 *
 * @fires lm-change - Emitted when the selection changes. `detail` has `value` and `values`.
 */
export class LmList extends LumbreElement {
  static styles = listStyles;

  static properties = {
    selectionMode: { attribute: 'selection-mode', type: String, reflect: true },
    value: { type: String },
    label: { type: String },
  };

  /** Selection behavior. */
  declare selectionMode: ListSelectionMode;
  /** Selected value in single-selection mode. */
  declare value: string;
  /** Accessible name for the list. */
  declare label: string;

  private readonly collection = new ItemCollectionController(this);

  constructor() {
    super();
    this.selectionMode = 'none';
    this.value = '';
    this.label = '';
  }

  /** Selected values, in DOM order. */
  get selectedValues(): string[] {
    return this.collection.items.filter((item) => item.selected).map((item) => item.value);
  }

  /** Selects or deselects an item by value. */
  select(value: string, selected = true, emit = true): void {
    const items = this.collection.items;
    const target = items.find((item) => item.value === value);
    if (!target || target.disabled) return;

    if (this.selectionMode === 'single') {
      for (const item of items) this.setItemSelected(item.element, item.value === value);
      this.value = value;
    } else if (this.selectionMode === 'multiple') {
      this.setItemSelected(target.element, selected);
    } else {
      return;
    }

    this.syncItems();
    if (emit) this.emitChange();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.syncItems();
    if (
      changed.has('value') &&
      this.selectionMode === 'single' &&
      this.value &&
      this.value !== this.selectedValues[0]
    ) {
      this.select(this.value, true, false);
    }
  }

  protected render() {
    const selectable = this.selectionMode !== 'none';
    return html`<div
      part="base"
      class="base"
      role=${selectable ? 'listbox' : 'list'}
      aria-label=${this.label || msg('List', { id: 'list.label' })}
      aria-multiselectable=${this.selectionMode === 'multiple' ? 'true' : undefined}
    >
      <slot @slotchange=${this.handleSlotChange}></slot>
    </div>`;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this.handleClick);
    this.addEventListener('keydown', this.handleKeydown);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.handleClick);
    this.removeEventListener('keydown', this.handleKeydown);
    super.disconnectedCallback();
  }

  private readonly handleSlotChange = (): void => {
    this.syncItems();
  };

  private readonly handleClick = (event: Event): void => {
    const item = this.itemFromEvent(event);
    if (!item || item.disabled) return;
    this.select(item.value, !item.selected);
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const item = this.itemFromEvent(event);
    if (!item) return;

    if (event.key === 'Home' || event.key === 'End') {
      const first = this.collection.firstEnabled();
      const last = this.collection.lastEnabled();
      const target = event.key === 'Home' ? first : last;
      if (!target) return;
      event.preventDefault();
      this.focusItem(target.value);
      if (this.selectionMode !== 'none') this.select(target.value);
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const next = this.collection.nextEnabled(item.value, event.key === 'ArrowDown' ? 1 : -1);
      if (next) {
        event.preventDefault();
        this.focusItem(next.value);
        if (this.selectionMode !== 'none') this.select(next.value);
      }
      return;
    }

    if ((event.key === 'Enter' || event.key === ' ') && this.selectionMode !== 'none') {
      event.preventDefault();
      this.select(item.value, !item.selected);
    }
  };

  private itemFromEvent(event: Event): LmListItem | null {
    return (
      event
        .composedPath()
        .find(
          (node): node is LmListItem =>
            node instanceof HTMLElement &&
            node.localName === 'lm-list-item' &&
            node.parentElement === this,
        ) ?? null
    );
  }

  private syncItems(): void {
    const selectable = this.selectionMode !== 'none';
    const items = this.collection.items;
    let active = items.find((item) => item.selected && !item.disabled)?.value;
    if (!active) active = items.find((item) => !item.disabled)?.value;

    for (const item of items) {
      const element = item.element as LmListItem;
      element.setAttribute('role', selectable ? 'option' : 'listitem');
      element.tabIndex = item.value === active ? 0 : -1;
      if (selectable) element.setAttribute('aria-selected', item.selected ? 'true' : 'false');
      else element.removeAttribute('aria-selected');
      if (item.disabled) element.setAttribute('aria-disabled', 'true');
      else element.removeAttribute('aria-disabled');
    }
  }

  private focusItem(value: string): void {
    const item = this.collection.findByValue(value);
    item?.element.focus();
  }

  private setItemSelected(element: HTMLElement, selected: boolean): void {
    (element as LmListItem).selected = selected;
  }

  private emitChange(): void {
    this.emit('lm-change', {
      value: this.selectionMode === 'single' ? this.value : (this.selectedValues[0] ?? ''),
      values: this.selectedValues,
    });
  }
}

defineElement('lm-list', LmList);

declare global {
  interface HTMLElementTagNameMap {
    'lm-list': LmList;
  }
}
