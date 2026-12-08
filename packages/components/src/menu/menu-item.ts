import { html, nothing } from 'lit';
import {
  defineElement,
  LumbreElement,
  SafeTriangleController,
  type SafeTrianglePoint,
} from '@lumbre-ui/core';
import { menuItemStyles } from './menu.styles.js';
import type { LmMenu } from './menu.js';

/**
 * An item inside `lm-menu`.
 *
 * With `href` the item renders a native link; without it renders a button.
 * A nested `lm-menu` in the `submenu` slot turns the item into a submenu
 * trigger, opened on hover, Right Arrow or activation and closed through the
 * geometric safe loop.
 *
 * @summary Menu item with link/button semantics and an optional submenu.
 *
 * @customElement lm-menu-item
 *
 * @slot - Item label.
 * @slot submenu - A nested `lm-menu` element.
 *
 * @part link - The link or button row.
 * @part indicator - The submenu indicator.
 *
 * @cssprop --lm-menu-item-padding - Item padding.
 * @cssprop --lm-menu-item-color - Item text color.
 * @cssprop --lm-menu-item-hover-bg - Hover background.
 * @cssprop --lm-menu-item-disabled-color - Disabled text color.
 */
export class LmMenuItem extends LumbreElement {
  static styles = menuItemStyles;

  static properties = {
    href: { type: String },
    target: { type: String },
    disabled: { type: Boolean, reflect: true },
    expanded: { type: Boolean, reflect: true },
    active: { type: Boolean },
  };

  /** Destination when the item is a link. */
  declare href: string;
  /** Link target. */
  declare target: string;
  /** Prevents activation and focus navigation. */
  declare disabled: boolean;
  /** Whether the submenu is open. */
  declare expanded: boolean;
  /** Whether the item is the active roving-tabindex item. */
  declare active: boolean;

  private readonly safeTriangle = new SafeTriangleController({
    submenu: () => this.submenuElement?.surfaceElement ?? null,
    isActive: () => this.submenuElement?.open === true,
    onClose: () => this.closeSubmenu(),
    delay: 50,
  });
  private pointerInside = false;
  private focusInside = false;
  private lastPointer: SafeTrianglePoint | null = null;

  constructor() {
    super();
    this.href = '';
    this.target = '';
    this.disabled = false;
    this.expanded = false;
    this.active = false;
  }

  /** Nested menu in the `submenu` slot, if any. */
  get submenuElement(): LmMenu | null {
    const children = this.children ? Array.from(this.children) : [];
    return (
      (children.find(
        (child): child is LmMenu =>
          child instanceof HTMLElement &&
          child.localName === 'lm-menu' &&
          child.getAttribute('slot') === 'submenu',
      ) as LmMenu | undefined) ?? null
    );
  }

  override focus(options?: FocusOptions): void {
    const element = this.focusableElement;
    if (element) {
      element.focus(options);
      return;
    }
    void this.updateComplete.then(() => this.focusableElement?.focus(options));
  }

  private get focusableElement(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('[part="link"]') ?? null;
  }

  openSubmenu(): void {
    const submenu = this.submenuElement;
    if (!submenu || this.disabled) return;
    this.closeSiblingSubmenus();
    this.expanded = true;
    submenu.show(this);
  }

  closeSubmenu(): void {
    const submenu = this.submenuElement;
    if (!submenu) return;
    this.expanded = false;
    submenu.hide();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('pointerenter', this.handlePointerEnter);
    this.addEventListener('pointermove', this.handlePointerMove);
    this.addEventListener('pointerleave', this.handlePointerLeave);
    this.addEventListener('focusin', this.handleFocusIn);
    this.addEventListener('focusout', this.handleFocusOut);
    this.addEventListener('lm-close', this.handleSubmenuClose);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('pointerenter', this.handlePointerEnter);
    this.removeEventListener('pointermove', this.handlePointerMove);
    this.removeEventListener('pointerleave', this.handlePointerLeave);
    this.removeEventListener('focusin', this.handleFocusIn);
    this.removeEventListener('focusout', this.handleFocusOut);
    this.removeEventListener('lm-close', this.handleSubmenuClose);
    this.safeTriangle.dispose();
    this.closeSubmenu();
    super.disconnectedCallback();
  }

  protected override updated(): void {
    const link = this.focusableElement;
    if (!link) return;
    link.setAttribute('role', 'menuitem');
    link.tabIndex = this.active && !this.disabled ? 0 : -1;
    if (this.disabled) link.setAttribute('aria-disabled', 'true');
    else link.removeAttribute('aria-disabled');
    if (this.submenuElement) {
      link.setAttribute('aria-haspopup', 'menu');
      link.setAttribute('aria-expanded', this.expanded ? 'true' : 'false');
    } else {
      link.removeAttribute('aria-haspopup');
      link.removeAttribute('aria-expanded');
    }
  }

  /** @internal Whether a pointer is inside the open submenu's safe loop. */
  containsPointer(point: SafeTrianglePoint): boolean {
    return this.safeTriangle.contains(point);
  }

  /** @internal Whether the pointer is inside the grace period after leaving. */
  isPointerInGrace(): boolean {
    return this.safeTriangle.active;
  }

  private readonly handlePointerEnter = (event: PointerEvent): void => {
    this.pointerInside = true;
    this.lastPointer = { x: event.clientX, y: event.clientY };
    this.safeTriangle.cancel();

    const menu = this.closest('lm-menu') as LmMenu | null;
    if (menu?.sheetNavigation) return;

    const point = { x: event.clientX, y: event.clientY };
    const protectedItem = menu?.items.find(
      (other) =>
        other !== this &&
        other.submenuElement?.open === true &&
        (other.containsPointer(point) || other.isPointerInGrace()),
    );
    if (protectedItem) return;

    this.closeSiblingSubmenus();
    if (this.submenuElement) this.openSubmenu();
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    this.lastPointer = { x: event.clientX, y: event.clientY };
  };

  private readonly handlePointerLeave = (event: PointerEvent): void => {
    this.pointerInside = false;
    if (!this.submenuElement || this.focusInside) return;
    const point =
      event.clientX === 0 && event.clientY === 0
        ? this.lastPointer
        : { x: event.clientX, y: event.clientY };
    if (point) this.safeTriangle.leave(point);
  };

  private readonly handleFocusIn = (): void => {
    this.focusInside = true;
  };

  private readonly handleFocusOut = (): void => {
    this.focusInside = false;
    if (!this.pointerInside && this.submenuElement && !this.submenuElement.open) {
      this.safeTriangle.cancel();
    }
  };

  private readonly handleSubmenuClose = (event: Event): void => {
    if (event.target === this.submenuElement) this.expanded = false;
  };

  private closeSiblingSubmenus(): void {
    const menu = this.closest('lm-menu') as (HTMLElement & { items?: LmMenuItem[] }) | null;
    for (const other of menu?.items ?? []) {
      if (other !== this) other.closeSubmenu();
    }
  }

  private readonly handleActivate = (event: MouseEvent): void => {
    if (this.disabled) {
      event.preventDefault();
      return;
    }
    if (this.submenuElement && !this.href) {
      event.preventDefault();
      const menu = this.closest('lm-menu') as LmMenu | null;
      if (menu?.sheetNavigation) {
        menu.navigateTo(this);
        return;
      }
      this.openSubmenu();
      const submenu = this.submenuElement;
      void submenu.updateComplete.then(() => {
        requestAnimationFrame(() => submenu.focus());
      });
    }
  };

  protected render() {
    const indicator = this.submenuElement
      ? html`<span part="indicator" class="indicator" aria-hidden="true">›</span>`
      : nothing;
    const content = html`<span class="content"><slot></slot></span>${indicator}`;

    if (this.href) {
      return html`<a
          part="link"
          class="link"
          href=${this.href}
          target=${this.target || nothing}
          @click=${this.handleActivate}
          >${content}</a
        >
        <slot name="submenu"></slot>`;
    }

    return html`<button part="link" class="link" type="button" @click=${this.handleActivate}>
        ${content}
      </button>
      <slot name="submenu"></slot>`;
  }
}

defineElement('lm-menu-item', LmMenuItem);

declare global {
  interface HTMLElementTagNameMap {
    'lm-menu-item': LmMenuItem;
  }
}
