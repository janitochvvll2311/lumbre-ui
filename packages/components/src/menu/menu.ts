import { html, nothing, type PropertyValues } from 'lit';
import {
  defineElement,
  floatingStyles,
  LumbreOverlayElement,
  renderFloatingSurface,
  type FloatingAnchor,
} from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import '../scrollbar/scrollbar.js';
import { menuStyles } from './menu.styles.js';
import type { LmMenuItem } from './menu-item.js';

/**
 * A navigation menu with an optional anchored popover or sheet presentation.
 *
 * The trigger is supplied through the `trigger` slot. Items are `lm-menu-item`
 * children. A nested `lm-menu` in an item's `submenu` slot creates a multilevel
 * menu; hover transitions use `SafeTriangleController` and a 50 ms grace. In the
 * sheet presentation, nested levels replace the sheet content and expose a back
 * action instead of opening further popovers.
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
 * @part scroll - The themed scroll container.
 * @part sheet - The sheet panel when the effective presentation is sheet.
 * @part backdrop - The modal backdrop in the sheet presentation.
 * @part navigation - Inline nested view used by sheet navigation.
 * @part navigation-header - Back row of an inline nested view.
 * @part navigation-title - Parent item title in an inline nested view.
 * @part back - Back button of an inline nested view.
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
      onPresentationChange: () => this.resetNavigation(),
    });

    this.disabled = false;
    this.ariaLabel = '';
    enableLocaleUpdates(this);
  }

  private navigationItem: LmMenuItem | null = null;

  /** Whether a sheet is navigating nested levels inline. @internal */
  get sheetNavigation(): boolean {
    return this.navigationRoot.resolvedPresentation === 'sheet';
  }

  /** Topmost menu in the nesting chain. @internal */
  get navigationRoot(): LmMenu {
    return this.parentMenu?.navigationRoot ?? this;
  }

  private get parentMenu(): LmMenu | null {
    return (this.parentElement?.closest('lm-menu') as LmMenu | null) ?? null;
  }

  private get parentItem(): LmMenuItem | null {
    return (this.parentElement?.closest('lm-menu-item') as LmMenuItem | null) ?? null;
  }

  /** Replaces the sheet content with an item's submenu. @internal */
  navigateTo(item: LmMenuItem): void {
    const submenu = item.submenuElement;
    if (!submenu || item.disabled) return;
    if (this.navigationItem === item) return;
    this.clearNavigation(false);
    this.navigationItem = item;
    this.setAttribute('data-navigation-active', '');
    item.setAttribute('data-navigation-parent', '');
    item.expanded = true;
    this.floating.configure({ dismissOnEscape: false });
    this.requestUpdate();
    submenu.requestUpdate();

    void Promise.all([this.updateComplete, submenu.updateComplete]).then(() => {
      const first = submenu.items.find((candidate) => !candidate.disabled);
      for (const candidate of submenu.items) candidate.active = candidate === first;
      if (first) first.focus();
      else submenu.shadowRoot?.querySelector<HTMLElement>('[part~="back"]')?.focus();
    });
  }

  /** Returns from a nested sheet view to the previous level. @internal */
  back(): void {
    const item = this.navigationItem;
    if (!item) return;
    this.clearNavigation(true);
    void this.updateComplete.then(() => {
      for (const candidate of this.items) candidate.active = candidate === item;
      item.focus();
    });
  }

  /** Clears every nested sheet view. @internal */
  resetNavigation(requestUpdate = true, configure = true): void {
    this.clearNavigation(false, configure);
    for (const item of this.items) {
      item.expanded = false;
      item.submenuElement?.resetNavigation();
    }
    if (requestUpdate) this.requestUpdate();
  }

  private clearNavigation(requestUpdate = true, configure = true): void {
    const item = this.navigationItem;
    if (item) {
      item.removeAttribute('data-navigation-parent');
      item.expanded = false;
      item.submenuElement?.requestUpdate();
    }
    this.navigationItem = null;
    this.removeAttribute('data-navigation-active');
    if (configure) this.floating.configure({ dismissOnEscape: true });
    if (requestUpdate) this.requestUpdate();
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
    return this.getAttribute('slot') === 'submenu' || this.closest?.('lm-menu-item') != null;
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
      } else {
        this.resetNavigation(false, false);
        queueMicrotask(() => this.floating.configure({ dismissOnEscape: true }));
      }
    }
  }

  protected override render() {
    const label = this.ariaLabel || msg('Menu', { id: 'menu.label' });
    const embedded = this.nested && this.sheetNavigation;
    const title = embedded ? this.itemLabel(this.parentItem) || label : label;
    const menuRole = this.sheetNavigation && this.navigationItem ? 'none' : 'menu';

    if (embedded && !this.isActiveNavigation()) return nothing;

    const className = embedded ? 'menu menu--embedded' : 'menu';
    const inner = html`
      <div
        part="menu"
        class=${className}
        role=${menuRole}
        tabindex=${menuRole === 'menu' ? '-1' : nothing}
        aria-label=${menuRole === 'menu' ? title : nothing}
      >
        <slot @slotchange=${this.syncItems}></slot>
      </div>
    `;
    const menu = embedded
      ? inner
      : html`
          <lm-scrollbar part="scroll" class="scroll" .focusable=${false}> ${inner} </lm-scrollbar>
        `;

    if (embedded) {
      return html`<div part="navigation" class="navigation">
        ${
          this.navigationItem
            ? nothing
            : html`<div part="navigation-header" class="navigation-header">
                <button
                  part="back"
                  class="back"
                  type="button"
                  aria-label=${msg('Back', { id: 'menu.back' })}
                  @click=${this.handleBack}
                >
                  <span aria-hidden="true">←</span>
                  <span>${msg('Back', { id: 'menu.back' })}</span>
                </button>
                <span part="navigation-title" class="navigation-title">${title}</span>
              </div>`
        }
        ${menu}
      </div>`;
    }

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

  private isActiveNavigation(): boolean {
    const item = this.parentItem;
    return item !== null && this.parentMenu?.navigationItem === item;
  }

  private itemLabel(item: LmMenuItem | null): string {
    if (!item) return '';
    return Array.from(item.childNodes)
      .filter((node) => node.nodeType !== 1 || (node as Element).getAttribute('slot') !== 'submenu')
      .map((node) => node.textContent ?? '')
      .join('')
      .trim();
  }

  private readonly handleBack = (): void => {
    this.parentMenu?.back();
  };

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
    if (this.sheetNavigation) {
      if (!item.submenuElement) this.navigationRoot.hide();
      return;
    }
    if (!item.submenuElement) this.hide();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (this.sheetNavigation) {
        event.stopPropagation();
        if (this.navigationItem) this.back();
        else if (this.nested) this.parentMenu?.back();
        else this.hide();
        return;
      }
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
      if (this.sheetNavigation) {
        this.navigateTo(item);
        return;
      }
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
      if (this.sheetNavigation) {
        event.stopPropagation();
        this.parentMenu?.back();
        return;
      }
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
