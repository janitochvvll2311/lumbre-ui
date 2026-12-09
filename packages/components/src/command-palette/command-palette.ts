import { html, nothing, type PropertyValues } from 'lit';
import { createId, defineElement, lockBodyScroll, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { commandPaletteStyles } from './command-palette.styles.js';
import type { LmCommandItem } from './command-item.js';

export type CommandPaletteCloseReason = 'api' | 'escape' | 'backdrop' | 'select';

function deepActiveElement(): HTMLElement | null {
  let active = typeof document === 'undefined' ? null : document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active instanceof HTMLElement ? active : null;
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/**
 * A modal command palette with search, keyboard navigation and pure selection
 * events.
 *
 * Items are `lm-command-item` children. The component filters by label,
 * keywords and text content, and emits `lm-select`; navigation and command
 * execution are composed by the application.
 *
 * @summary Searchable modal command list with keyboard navigation.
 *
 * @customElement lm-command-palette
 *
 * @slot - `lm-command-item` children.
 *
 * @part dialog - The native dialog surface.
 * @part search - The search row.
 * @part input - The search input.
 * @part listbox - The option list.
 * @part empty - Empty-results message.
 *
 * @cssprop --lm-command-width - Maximum dialog width.
 * @cssprop --lm-command-max-block - Maximum dialog height.
 * @cssprop --lm-command-padding - Inner padding.
 * @cssprop --lm-command-bg - Surface background.
 * @cssprop --lm-command-color - Surface text color.
 * @cssprop --lm-command-border - Border color.
 * @cssprop --lm-command-radius - Corner radius.
 *
 * @fires lm-open - Emitted when the palette opens.
 * @fires lm-select - Emitted when an item is activated. `detail.value` and `detail.label`.
 * @fires lm-close - Emitted when the palette closes. `detail.reason` is the source.
 */
export class LmCommandPalette extends LumbreElement {
  static styles = commandPaletteStyles;

  static properties = {
    open: { type: Boolean, reflect: true },
    query: { type: String },
    label: { type: String },
    placeholder: { type: String },
  };

  /** Whether the palette is open. */
  declare open: boolean;
  /** Current search query. */
  declare query: string;
  /** Accessible name for the dialog and list. */
  declare label: string;
  /** Placeholder for the search input. */
  declare placeholder: string;

  private readonly listId = createId('lm-command-list');
  private activeIndex = -1;
  private returnFocus: HTMLElement | null = null;
  private releaseScrollLock?: () => void;
  private opened = false;
  private pendingReason: CommandPaletteCloseReason | null = null;

  constructor() {
    super();
    this.open = false;
    this.query = '';
    this.label = '';
    this.placeholder = '';
    enableLocaleUpdates(this);
  }

  /** Opens the palette and resets the query. */
  show(): void {
    if (this.open) return;
    this.returnFocus = deepActiveElement();
    this.query = '';
    this.activeIndex = -1;
    this.open = true;
  }

  /** Closes the palette. */
  hide(reason: CommandPaletteCloseReason = 'api'): void {
    if (!this.open) return;
    this.pendingReason = reason;
    this.open = false;
  }

  /** Direct `lm-command-item` children, in DOM order. */
  get items(): LmCommandItem[] {
    return Array.from(this.children ?? []).filter(
      (child): child is LmCommandItem =>
        child instanceof HTMLElement && child.localName === 'lm-command-item',
    );
  }

  protected override render() {
    const label = this.label || msg('Command palette', { id: 'commandPalette.label' });
    const placeholder =
      this.placeholder || msg('Type a command…', { id: 'commandPalette.placeholder' });
    const empty = this.open && this.filteredItems.length === 0;

    return html`<dialog
      part="dialog"
      class="dialog"
      aria-modal="true"
      aria-label=${label}
      tabindex="-1"
      @cancel=${this.handleCancel}
      @click=${this.handleDialogClick}
      @keydown=${this.handleDialogKeydown}
      @close=${this.handleDialogClose}
    >
      <div part="search" class="search">
        <input
          part="input"
          class="input"
          type="text"
          role="combobox"
          autocomplete="off"
          spellcheck="false"
          aria-expanded=${this.open ? 'true' : 'false'}
          aria-controls=${this.listId}
          aria-autocomplete="list"
          aria-label=${msg('Search commands', { id: 'commandPalette.search' })}
          placeholder=${placeholder}
          .value=${this.query}
          @input=${this.handleInput}
          @keydown=${this.handleKeydown}
        />
      </div>
      <div part="listbox" class="listbox" id=${this.listId} role="listbox" aria-label=${label}>
        <slot @slotchange=${this.handleSlotChange}></slot>
        ${
          empty
            ? html`<p part="empty" class="empty">
                ${msg('No results', { id: 'commandPalette.empty' })}
              </p>`
            : nothing
        }
      </div>
    </dialog>`;
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.syncItems();

    const dialog = this.dialogElement;
    if (!dialog) return;

    if (this.open && !dialog.open) {
      dialog.showModal();
      this.opened = true;
      this.releaseScrollLock = lockBodyScroll();
      this.emit('lm-open');
      this.inputElement?.focus();
      this.inputElement?.select();
    } else if (!this.open && dialog.open) {
      dialog.close();
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this.handleItemClick);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.handleItemClick);
    this.releaseScrollLock?.();
    this.releaseScrollLock = undefined;
    this.opened = false;
    this.open = false;
    this.returnFocus = null;
    super.disconnectedCallback();
  }

  private get filteredItems(): LmCommandItem[] {
    const query = normalize(this.query);
    if (!query) return this.items;
    return this.items.filter((item) => normalize(item.searchText).includes(query));
  }

  private get enabledFilteredItems(): LmCommandItem[] {
    return this.filteredItems.filter((item) => !item.disabled);
  }

  private get dialogElement(): HTMLDialogElement | null {
    return this.renderRoot?.querySelector<HTMLDialogElement>('dialog') ?? null;
  }

  private get inputElement(): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>('input') ?? null;
  }

  private syncItems(): void {
    const items = this.items;
    const filtered = this.filteredItems;
    if (this.activeIndex >= filtered.length) this.activeIndex = -1;
    if (this.activeIndex < 0 || filtered[this.activeIndex]?.disabled) {
      this.activeIndex = filtered.findIndex((item) => !item.disabled);
    }
    const active = filtered[this.activeIndex];

    for (const [index, item] of items.entries()) {
      const visible = filtered.includes(item);
      item.hidden = !visible;
      item.active = visible && item === active;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', item === active ? 'true' : 'false');
      if (item.disabled) item.setAttribute('aria-disabled', 'true');
      else item.removeAttribute('aria-disabled');
      if (!item.id) item.id = `${this.listId}-option-${index}`;
    }

    const input = this.inputElement;
    if (!input) return;
    if (active) input.setAttribute('aria-activedescendant', active.id);
    else input.removeAttribute('aria-activedescendant');
  }

  private select(item: LmCommandItem): void {
    if (!item || item.disabled || item.hidden) return;
    this.emit('lm-select', { value: item.value, label: item.label || item.searchText });
    this.hide('select');
  }

  private moveActive(direction: 1 | -1): void {
    const items = this.enabledFilteredItems;
    if (items.length === 0) return;
    const current = this.filteredItems[this.activeIndex];
    const index = current && !current.disabled ? items.indexOf(current) : -1;
    const target =
      index < 0
        ? direction === 1
          ? items[0]
          : items[items.length - 1]
        : items[(index + direction + items.length) % items.length];
    if (!target) return;
    this.activeIndex = this.filteredItems.indexOf(target);
    this.syncItems();
  }

  private readonly handleSlotChange = (): void => {
    this.requestUpdate();
  };

  private readonly handleInput = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    this.query = input.value;
    this.activeIndex = -1;
    this.syncItems();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.moveActive(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.moveActive(-1);
        break;
      case 'Home':
        event.preventDefault();
        this.activeIndex = this.filteredItems.findIndex((item) => !item.disabled);
        this.syncItems();
        break;
      case 'End': {
        event.preventDefault();
        const items = this.filteredItems;
        let index = items.length - 1;
        while (index >= 0 && items[index]?.disabled) index -= 1;
        this.activeIndex = index;
        this.syncItems();
        break;
      }
      case 'Enter': {
        event.preventDefault();
        const item = this.filteredItems[this.activeIndex];
        if (item) this.select(item);
        break;
      }
      case 'Escape':
        event.preventDefault();
        this.hide('escape');
        break;
      default:
        break;
    }
  };

  private readonly handleCancel = (event: Event): void => {
    event.preventDefault();
    this.hide('escape');
  };

  private readonly handleDialogKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    this.hide('escape');
  };

  private readonly handleItemClick = (event: MouseEvent): void => {
    const item = event
      .composedPath()
      .find(
        (node): node is LmCommandItem =>
          node instanceof HTMLElement &&
          node.localName === 'lm-command-item' &&
          node.parentElement === this,
      );
    if (item) this.select(item);
  };

  private readonly handleDialogClick = (event: MouseEvent): void => {
    if (event.target === this.dialogElement) this.hide('backdrop');
  };

  private readonly handleDialogClose = (): void => {
    const reason = this.pendingReason ?? 'api';
    this.pendingReason = null;
    if (this.opened) {
      this.opened = false;
      this.releaseScrollLock?.();
      this.releaseScrollLock = undefined;
      this.emit('lm-close', { reason });
    }
    if (this.open) this.open = false;
    const target = this.returnFocus;
    this.returnFocus = null;
    if (target?.isConnected) target.focus();
  };
}

defineElement('lm-command-palette', LmCommandPalette);

declare global {
  interface HTMLElementTagNameMap {
    'lm-command-palette': LmCommandPalette;
  }
}
