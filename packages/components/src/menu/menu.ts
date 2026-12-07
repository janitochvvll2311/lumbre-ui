import { html, type PropertyValues } from 'lit';
import {
  defineElement,
  floatingStyles,
  LumbreOverlayElement,
  renderFloatingSurface,
  type FloatingAnchor,
} from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { menuStyles } from './menu.styles.js';
import type { LmMenuItem } from './menu-item.js';

/**
 * A navigation menu with an optional anchored popover or sheet presentation.
 *
 * The trigger is supplied through the `trigger` slot. Items are `lm-menu-item`
 * children. A nested `lm-menu` in an item's `submenu` slot creates a multilevel
 * menu; hover transitions use `SafeTriangleController` and a 50 ms grace.
 *
 * @summary Navigation menu with adaptive presentation and nested submenus.
 *
 * @customElement lm-menu
 *
 * @slot trigger - The element that opens the menu.
 * @slot - `lm-menu-item` children.
 *
 * @part surface - The floating surface.
 * @part menu - The menu container.
 * @part sheet - The sheet panel when the effective presentation is sheet.
 * @part backdrop - The modal backdrop in the sheet presentation.
 *
 * @cssprop --lm-menu-bg - Surface background.
 * @cssprop --lm-menu-color - Surface text color.
 * @cssprop --lm-menu-radius - Surface corner radius.
 * @cssprop --lm-menu-min-inline - Minimum surface width.
 * @cssprop --lm-menu-max-block - Maximum surface height.
 *
 * @fires lm-open - Emitted when the menu opens. `detail.presentation` is effective.
 * @fires lm-close - Emitted when the menu closes. `detail.presentation` is effective.
 */
export class LmMenu extends LumbreOverlayElement {
  static styles = [floatingStyles, menuStyles];

  static properties = {
    ...LumbreOverlayElement.properties,
    disabled: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Disables opening the menu. */
  declare disabled: boolean;
  /** Accessible name for the menu. */
  declare ariaLabel: string;

  constructor() {
    super({
      presentation: 'auto',
      placement: 'bottom-start',
      offset: 4,
      dismissOnOutsideClick: true,
      restoreFocus: true,
      container: () => this.parentElement,
      onOpen: () => this.handleOpened(),
    });

    this.disabled = false;
    this.ariaLabel = '';
    enableLocaleUpdates(this);
  }

  /** Direct menu items, in DOM order. */
  get items(): LmMenuItem[] {
    return Array.from(this.children).filter(
      (child): child is LmMenuItem => child.localName === 'lm-menu-item',
    );
  }

  /** Floating surface, used for pointer geometry and safe-loop detection. */
  get surfaceElement(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('[part~="surface"]') ?? null;
  }

  /** Whether this menu is rendered as another item's submenu. */
  get nested(): boolean {
    return this.getAttribute('slot') === 'submenu' || this.closest('lm-menu-item') !== null;
  }

  private get triggerElement(): HTMLElement | null {
    return (
      (Array.from(this.children).find(
        (child): child is HTMLElement =>
          child instanceof HTMLElement && child.getAttribute('slot') === 'trigger',
      ) as HTMLElement | undefined) ?? null
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this.handleClick);
    this.addEventListener('keydown', this.handleKeydown);
    if (this.nested) {
      this.presentation = 'popover';
      this.placement = 'right-start';
    }
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.handleClick);
    this.removeEventListener('keydown', this.handleKeydown);
    super.disconnectedCallback();
  }

  override show(anchor: FloatingAnchor | null = this.anchor): void {
    if (this.disabled) return;
    const parent = this.closest<HTMLElement>('lm-menu-item');
    const target = this.nested ? (anchor ?? parent) : (this.triggerElement ?? anchor);
    super.show(target);
  }

  override focus(options?: FocusOptions): void {
    if (this.open || this.nested) {
      this.items.find((item) => !item.disabled)?.focus(options);
      return;
    }
    this.triggerElement?.focus(options);
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.syncTrigger();
    if (changed.has('open')) {
      for (const item of this.items) item.active = false;
      if (this.open) {
        const first = this.items.find((item) => !item.disabled);
        if (first) first.active = true;
      }
    }
  }

  protected override render() {
    const label = this.ariaLabel || msg('Menu', { id: 'menu.label' });
    const menu = html`
      <div part="menu" class="menu" role="menu" tabindex="-1" aria-label=${label}>
        <slot @slotchange=${this.syncItems}></slot>
      </div>
    `;

    const content =
      this.resolvedPresentation === 'sheet'
        ? html`<div part="sheet" class="sheet" role="dialog" aria-modal="true" aria-label=${label}>
            ${menu}
          </div>`
        : menu;

    return html`<slot name="trigger"></slot>${renderFloatingSurface(this.floating, {
        content,
      })}`;
  }

  private syncItems = (): void => {
    if (!this.open) return;
    const active = this.items.find((item) => item.active && !item.disabled);
    if (active) return;
    const first = this.items.find((item) => !item.disabled);
    if (!first) return;
    for (const item of this.items) item.active = false;
    first.active = true;
  };

  private syncTrigger(): void {
    const trigger = this.triggerElement;
    if (!trigger) return;
    const target = trigger.matches('button, a, [tabindex]')
      ? trigger
      : trigger.querySelector<HTMLElement>('button, a, [tabindex]');
    target?.setAttribute('aria-haspopup', 'menu');
    target?.setAttribute('aria-expanded', this.open ? 'true' : 'false');
  }

  private handleOpened(): void {
    const first = this.items.find((item) => !item.disabled);
    if (!first) return;
    for (const item of this.items) item.active = item === first;
    if (!this.nested && this.matches(':focus-within')) {
      void this.updateComplete.then(() => first.focus());
    }
  }

  private itemFromEvent(event: Event): LmMenuItem | undefined {
    return event
      .composedPath()
      .find(
        (node): node is LmMenuItem =>
          node instanceof HTMLElement &&
          node.localName === 'lm-menu-item' &&
          node.parentElement === this,
      );
  }

  private readonly handleClick = (event: Event): void => {
    if (this.triggerElement && event.composedPath().includes(this.triggerElement)) {
      this.toggle();
      return;
    }
    const item = this.itemFromEvent(event);
    if (!item || item.disabled) return;
    if (!item.submenuElement) this.hide();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (this.nested) {
        const host = this.closest('lm-menu-item') as LmMenuItem | null;
        this.hide();
        host?.focus();
      } else {
        this.hide();
      }
      return;
    }

    if (event.key === 'Tab') {
      this.hide();
      return;
    }

    const item = this.itemFromEvent(event);
    if (!item) return;
    const enabled = this.items.filter((candidate) => !candidate.disabled);
    if (enabled.length === 0) return;
    const index = enabled.indexOf(item);

    if (event.key === 'ArrowRight') {
      if (!item.submenuElement) return;
      event.preventDefault();
      for (const other of this.items) if (other !== item) other.closeSubmenu();
      item.openSubmenu();
      const submenu = item.submenuElement;
      if (submenu) {
        void submenu.updateComplete.then(() => {
          requestAnimationFrame(() => submenu.focus());
        });
      }
      return;
    }

    if (event.key === 'ArrowLeft' && this.nested) {
      event.preventDefault();
      const host = this.closest('lm-menu-item') as LmMenuItem | null;
      this.hide();
      host?.focus();
      return;
    }

    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next =
      event.key === 'Home'
        ? enabled[0]
        : event.key === 'End'
          ? enabled[enabled.length - 1]
          : event.key === 'ArrowDown'
            ? enabled[(index + 1) % enabled.length]
            : enabled[(index - 1 + enabled.length) % enabled.length];
    if (!next) return;
    for (const candidate of this.items) candidate.active = candidate === next;
    next.focus();
  };
}

defineElement('lm-menu', LmMenu);

declare global {
  interface HTMLElementTagNameMap {
    'lm-menu': LmMenu;
  }
}
