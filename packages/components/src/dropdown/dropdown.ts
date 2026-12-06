import { html, nothing, type PropertyValues } from 'lit';
import {
  defineElement,
  floatingStyles,
  ItemCollectionController,
  type ItemCollectionItem,
  LumbreOverlayElement,
  renderFloatingSurface,
} from '@lumbre-ui/core';
import { dropdownStyles } from './dropdown.styles.js';

export type DropdownPresentation = 'auto' | 'popover' | 'sheet';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function isFocusable(element: HTMLElement): boolean {
  if (!element.matches(FOCUSABLE)) return false;
  if (element.hasAttribute('disabled') || element.getAttribute('aria-hidden') === 'true')
    return false;
  if (element.getClientRects().length === 0) return false;
  const style = getComputedStyle(element);
  return style.visibility !== 'hidden' && style.display !== 'none';
}

function findFocusable(root: Node): HTMLElement | null {
  if (root instanceof HTMLElement) {
    if (isFocusable(root)) return root;
    if (root.shadowRoot) {
      const inner = findFocusable(root.shadowRoot);
      if (inner) return inner;
    }
  }

  for (const child of root.childNodes) {
    const found = findFocusable(child);
    if (found) return found;
  }
  return null;
}

interface SavedTriggerAria {
  haspopup: string | null;
  expanded: string | null;
  disabled: string | null;
}

/**
 * An anchored dropdown of selectable rich options.
 *
 * The trigger is supplied through the `trigger` slot. Direct children without
 * a slot are the options (native `<option>` or `lm-option`).
 *
 * @summary Anchored single-select dropdown with rich options.
 *
 * @customElement lm-dropdown
 *
 * @slot trigger - The element that opens the dropdown.
 * @slot - The options, using `lm-option` or native `<option>`.
 *
 * @part surface - The floating surface.
 * @part listbox - The option list.
 * @part sheet - The sheet panel when the effective presentation is sheet.
 * @part backdrop - The modal backdrop in the sheet presentation.
 *
 * @cssprop --lm-dropdown-surface-bg - Surface background.
 * @cssprop --lm-dropdown-surface-fg - Surface text color.
 * @cssprop --lm-dropdown-surface-radius - Surface corner radius.
 * @cssprop --lm-dropdown-max-block - Maximum panel height.
 * @cssprop --lm-dropdown-z - Surface z-index.
 *
 * @fires lm-change - Emitted when the value changes. `detail.value` contains the value.
 * @fires lm-open - Emitted when the dropdown opens. `detail.presentation` is the effective presentation.
 * @fires lm-close - Emitted when the dropdown closes. `detail.presentation` is the effective presentation.
 */
export class LmDropdown extends LumbreOverlayElement {
  static styles = [floatingStyles, dropdownStyles];

  static properties = {
    ...LumbreOverlayElement.properties,
    value: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Selected option value. */
  declare value: string;
  /** Disables opening and selecting. */
  declare disabled: boolean;
  /** Accessible name when the trigger text is not enough. */
  declare ariaLabel: string;

  private readonly collection = new ItemCollectionController(this);
  private activeIndex = -1;
  private typeahead = '';
  private typeaheadTimer: number | undefined;
  private seenCollectionVersion = 0;
  private trigger: HTMLElement | null = null;
  private ariaTarget: HTMLElement | null = null;
  private savedTriggerAria: SavedTriggerAria | null = null;
  private syncFrame: number | undefined;

  constructor() {
    super({
      presentation: 'auto',
      placement: 'bottom-start',
      offset: 4,
      dismissOnOutsideClick: true,
      restoreFocus: true,
      container: () => this.parentElement,
      onOpen: () => this.handleOpened(),
      onClose: () => this.handleClosed(),
      onPresentationChange: () => {
        if (this.open) this.focusActive();
      },
    });

    this.value = '';
    this.disabled = false;
    this.ariaLabel = '';
  }

  /** Effective presentation for the current viewport. */
  get resolvedPresentation(): 'popover' | 'sheet' {
    return this.floating.resolvedPresentation;
  }

  private get options(): ItemCollectionItem[] {
    const trigger = this.triggerElement;
    return this.collection.items.filter(
      (item) => item.element !== trigger && item.element.getAttribute('slot') !== 'trigger',
    );
  }

  private get triggerElement(): HTMLElement | null {
    const children = this.children ? Array.from(this.children) : [];
    return (
      children.find(
        (child): child is HTMLElement =>
          child instanceof HTMLElement && child.getAttribute('slot') === 'trigger',
      ) ?? null
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this.handleClick);
    this.addEventListener('keydown', this.handleKeydown);
    // A delegating trigger (for example `lm-button`) may render its internal
    // focusable element after this host's first update.
    this.syncFrame = window.requestAnimationFrame(() => {
      this.syncFrame = undefined;
      this.syncTrigger();
      this.syncOptions();
    });
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.handleClick);
    this.removeEventListener('keydown', this.handleKeydown);
    if (this.syncFrame !== undefined) window.cancelAnimationFrame(this.syncFrame);
    this.syncFrame = undefined;
    window.clearTimeout(this.typeaheadTimer);
    this.typeaheadTimer = undefined;
    this.restoreTriggerAria();
    this.trigger = null;
    this.ariaTarget = null;
    super.disconnectedCallback();
  }

  override show(): void {
    if (this.disabled || this.options.length === 0) return;
    if (this.open) return;
    this.selectActive('selected');
    super.show(this.triggerElement);
  }

  override toggle(): void {
    if (this.open) this.hide();
    else this.show();
  }

  override focus(options?: FocusOptions): void {
    if (this.open) {
      this.focusActive(options);
      return;
    }
    const target = this.focusableTrigger();
    target?.focus(options);
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);

    if (changed.has('disabled') && this.disabled && this.open) {
      this.hide();
    }

    if (this.collection.version !== this.seenCollectionVersion) {
      this.seenCollectionVersion = this.collection.version;
      if (this.value && !this.options.some((item) => item.value === this.value)) this.value = '';
    }

    if (this.open && this.activeIndex < 0) {
      const selected = this.options.findIndex(
        (item) => item.value === this.value && !item.disabled,
      );
      this.activeIndex = selected >= 0 ? selected : this.firstEnabledIndex();
    }

    this.syncOptions();
    this.syncTrigger();

    if (changed.has('open') && this.open) {
      void this.updateComplete.then(() => this.focusActive());
    }

    if (changed.has('open') && !this.open && this.activeIndex !== -1) {
      this.activeIndex = -1;
      this.syncOptions();
    }
  }

  protected override render() {
    return html`
      <slot name="trigger"></slot>
      ${renderFloatingSurface(this.floating, { content: this.renderSurfaceContent() })}
    `;
  }

  private renderSurfaceContent() {
    const listbox = this.renderListbox();
    if (this.resolvedPresentation !== 'sheet') return listbox;

    return html`
      <div
        part="sheet"
        class="sheet"
        role="dialog"
        aria-modal="true"
        aria-label=${this.accessibleLabel || nothing}
      >
        ${listbox}
      </div>
    `;
  }

  private renderListbox() {
    return html`
      <div
        part="listbox"
        class="listbox"
        role="listbox"
        tabindex="-1"
        aria-label=${this.accessibleLabel || nothing}
        @pointermove=${this.handlePointerMove}
      >
        <slot @slotchange=${this.handleSlotChange}></slot>
      </div>
    `;
  }

  private get accessibleLabel(): string {
    if (this.ariaLabel) return this.ariaLabel;
    return this.triggerElement?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }

  private readonly handleSlotChange = (): void => {
    this.syncOptions();
    this.requestUpdate();
  };

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.disabled) return;

    const path = event.composedPath();
    const index = this.open ? this.indexOfPath(path) : -1;
    if (index >= 0) {
      event.preventDefault();
      this.choose(index);
      return;
    }

    const trigger = this.triggerElement;
    if (!trigger || !path.includes(trigger)) return;

    event.preventDefault();
    this.toggle();
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.open || this.disabled) return;

    const index = this.indexOfPath(event.composedPath());
    if (index < 0 || index === this.activeIndex || this.options[index]?.disabled) return;
    this.activeIndex = index;
    this.syncOptions();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    if (event.defaultPrevented) return;

    const fromTrigger = this.isFromTrigger(event);

    if (!this.open) {
      if (!fromTrigger) return;
      if (
        event.key === 'Enter' ||
        event.key === ' ' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp'
      ) {
        event.preventDefault();
        this.selectActive(
          event.key === 'ArrowUp'
            ? 'last'
            : event.key === 'Enter' || event.key === ' '
              ? 'selected'
              : 'first',
        );
        super.show(this.triggerElement);
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        this.moveActive(event.key === 'ArrowDown' ? 1 : -1);
        break;
      case 'Home':
      case 'End':
        event.preventDefault();
        this.selectActive(event.key === 'Home' ? 'first' : 'last');
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.choose(this.activeIndex);
        break;
      case 'Escape':
        event.preventDefault();
        this.hide();
        break;
      case 'Tab':
        if (this.resolvedPresentation !== 'sheet') this.hide();
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault();
          this.handleTypeahead(event.key);
        }
        break;
    }
  };

  private handleOpened(): void {
    if (this.activeIndex < 0) this.selectActive('selected');
    this.syncOptions();
    this.syncTrigger();
    void this.updateComplete.then(() => this.focusActive());
  }

  private handleClosed(): void {
    this.activeIndex = -1;
    this.syncOptions();
    this.syncTrigger();
  }

  private selectActive(direction: 'first' | 'selected' | 'last'): void {
    const items = this.options;
    if (items.length === 0) {
      this.activeIndex = -1;
      return;
    }

    let index = -1;
    if (direction === 'selected') {
      index = items.findIndex((item) => item.value === this.value && !item.disabled);
    }
    if (index < 0)
      index = direction === 'last' ? this.lastEnabledIndex() : this.firstEnabledIndex();
    this.activeIndex = index;
    this.syncOptions();
    void this.updateComplete.then(() => this.focusActive());
  }

  private moveActive(delta: 1 | -1): void {
    const items = this.options;
    if (items.length === 0) return;

    let index = this.activeIndex;
    for (let step = 0; step < items.length; step += 1) {
      index = (index + delta + items.length) % items.length;
      if (!items[index]?.disabled) {
        this.activeIndex = index;
        this.syncOptions();
        this.focusActive();
        return;
      }
    }
  }

  private firstEnabledIndex(): number {
    return this.options.findIndex((item) => !item.disabled);
  }

  private lastEnabledIndex(): number {
    for (let index = this.options.length - 1; index >= 0; index -= 1) {
      if (!this.options[index]?.disabled) return index;
    }
    return -1;
  }

  private choose(index: number): void {
    const item = this.options[index];
    if (!item || item.disabled) return;

    const changed = item.value !== this.value;
    this.value = item.value;
    this.syncOptions();
    this.hide();
    if (changed) this.emit('lm-change', { value: item.value });
  }

  private handleTypeahead(character: string): void {
    window.clearTimeout(this.typeaheadTimer);
    const value = character.toLowerCase();
    this.typeahead = this.typeahead.endsWith(value) ? value : this.typeahead + value;
    this.typeaheadTimer = window.setTimeout(() => {
      this.typeahead = '';
    }, 500);

    const items = this.options;
    const start = this.activeIndex >= 0 ? this.activeIndex + 1 : 0;
    for (let step = 0; step < items.length; step += 1) {
      const index = (start + step) % items.length;
      const item = items[index];
      if (item && !item.disabled && item.label.toLowerCase().startsWith(this.typeahead)) {
        this.activeIndex = index;
        this.syncOptions();
        this.focusActive();
        return;
      }
    }
  }

  private focusActive(options?: FocusOptions): void {
    if (!this.open || this.activeIndex < 0) return;
    const item = this.options[this.activeIndex];
    if (!item || item.disabled) return;
    item.element.focus(options ?? { preventScroll: true });
    item.element.scrollIntoView({ block: 'nearest' });
  }

  private syncOptions(): void {
    const items = this.options;
    for (const [index, item] of items.entries()) {
      const element = item.element;
      const active = this.open && index === this.activeIndex;
      element.setAttribute('role', 'option');
      element.setAttribute('aria-selected', item.value === this.value ? 'true' : 'false');
      if (item.disabled) element.setAttribute('aria-disabled', 'true');
      else element.removeAttribute('aria-disabled');
      element.setAttribute('tabindex', active ? '0' : '-1');
      element.toggleAttribute('data-active', active);
      element.toggleAttribute('data-selected', item.value === this.value);
    }
  }

  private syncTrigger(): void {
    const trigger = this.triggerElement;
    if (!trigger) return;

    if (this.trigger !== trigger) {
      this.restoreTriggerAria();
      this.trigger = trigger;
    }

    const target = findFocusable(trigger) ?? trigger;
    if (this.ariaTarget !== target) {
      this.restoreTriggerAria();
      this.ariaTarget = target;
      this.savedTriggerAria = {
        haspopup: target.getAttribute('aria-haspopup'),
        expanded: target.getAttribute('aria-expanded'),
        disabled: target.getAttribute('aria-disabled'),
      };
    }

    if (!this.ariaTarget) return;
    this.ariaTarget.setAttribute('aria-haspopup', 'listbox');
    this.ariaTarget.setAttribute('aria-expanded', this.open ? 'true' : 'false');
    if (this.disabled) this.ariaTarget.setAttribute('aria-disabled', 'true');
    else this.restoreAriaAttribute('aria-disabled', this.savedTriggerAria?.disabled ?? null);
  }

  private restoreAriaAttribute(name: 'aria-disabled', value: string | null): void {
    if (!this.ariaTarget) return;
    if (value === null) this.ariaTarget.removeAttribute(name);
    else this.ariaTarget.setAttribute(name, value);
  }

  private restoreTriggerAria(): void {
    if (this.ariaTarget && this.savedTriggerAria) {
      this.restoreAttribute(this.ariaTarget, 'aria-haspopup', this.savedTriggerAria.haspopup);
      this.restoreAttribute(this.ariaTarget, 'aria-expanded', this.savedTriggerAria.expanded);
      this.restoreAttribute(this.ariaTarget, 'aria-disabled', this.savedTriggerAria.disabled);
    }
    this.savedTriggerAria = null;
  }

  private restoreAttribute(element: HTMLElement, name: string, value: string | null): void {
    if (value === null) element.removeAttribute(name);
    else element.setAttribute(name, value);
  }

  private focusableTrigger(): HTMLElement | null {
    const trigger = this.triggerElement;
    return trigger ? (findFocusable(trigger) ?? trigger) : null;
  }

  private isFromTrigger(event: Event): boolean {
    const trigger = this.triggerElement;
    if (!trigger) return false;
    if (event.composedPath().includes(trigger)) return true;
    const target = event.target;
    return target instanceof Node && trigger.contains(target);
  }

  private indexOfPath(path: EventTarget[]): number {
    return this.options.findIndex((item) => path.includes(item.element));
  }
}

defineElement('lm-dropdown', LmDropdown);

declare global {
  interface HTMLElementTagNameMap {
    'lm-dropdown': LmDropdown;
  }
}
