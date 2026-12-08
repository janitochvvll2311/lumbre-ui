import { html, nothing, type PropertyValues } from 'lit';
import {
  createId,
  defineElement,
  floatingStyles,
  LumbreOverlayElement,
  renderFloatingSurface,
  type FloatingAnchor,
} from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { popoverStyles } from './popover.styles.js';

export type PopoverTrigger = 'click' | 'manual';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface SavedTriggerAria {
  haspopup: string | null;
  expanded: string | null;
  controls: string | null;
}

function isFocusable(element: HTMLElement): boolean {
  if (!element.matches(FOCUSABLE)) return false;
  if (element.hasAttribute('disabled') || element.getAttribute('aria-hidden') === 'true')
    return false;
  if (element.getClientRects().length === 0) return false;
  const style = getComputedStyle(element);
  return style.visibility !== 'hidden' && style.display !== 'none';
}

/**
 * Finds the element that actually takes focus, crossing shadow roots.
 *
 * Hosts such as `lm-button` are not focusable themselves: the inner `<button>`
 * is. The trigger ARIA has to live on that element.
 */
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

/**
 * A generic anchored popover with dialog semantics.
 *
 * The trigger is supplied through the `trigger` slot and the content through
 * the default slot. The component only owns opening, closing, positioning and
 * the trigger ARIA; the content is entirely composed by the application.
 *
 * @summary Generic anchored popover with dialog semantics.
 *
 * @customElement lm-popover
 *
 * @slot trigger - The element that opens the popover.
 * @slot - The popover content.
 *
 * @part surface - The floating surface.
 * @part dialog - The dialog container.
 * @part backdrop - The modal backdrop in the sheet presentation.
 *
 * @cssprop --lm-popover-padding - Inner padding of the dialog.
 * @cssprop --lm-popover-min-inline - Minimum dialog width.
 * @cssprop --lm-popover-max-inline - Maximum dialog width.
 *
 * @fires lm-open - Emitted when the popover opens. `detail.presentation` is effective.
 * @fires lm-close - Emitted when the popover closes. `detail.presentation` is effective.
 */
export class LmPopover extends LumbreOverlayElement {
  static styles = [floatingStyles, popoverStyles];

  static properties = {
    ...LumbreOverlayElement.properties,
    trigger: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    ariaLabel: { attribute: 'aria-label', type: String },
  };

  /** Interaction that opens the popover. */
  declare trigger: PopoverTrigger;
  /** Disables opening the popover. */
  declare disabled: boolean;
  /** Accessible name when the trigger text is not enough. */
  declare ariaLabel: string;

  private readonly dialogId = createId('lm-popover');
  private triggerElement: HTMLElement | null = null;
  private ariaTarget: HTMLElement | null = null;
  private savedTriggerAria: SavedTriggerAria | null = null;

  constructor() {
    super({
      presentation: 'auto',
      placement: 'bottom-start',
      offset: 8,
      dismissOnOutsideClick: true,
      dismissOnEscape: true,
      restoreFocus: true,
      focusOnOpen: false,
      container: () => this.parentElement,
    });

    this.trigger = 'click';
    this.disabled = false;
    this.ariaLabel = '';
    enableLocaleUpdates(this);
  }

  /** Effective presentation for the current viewport. */
  get resolvedPresentation(): 'popover' | 'sheet' {
    return this.floating.resolvedPresentation;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this.handleClick);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('click', this.handleClick);
    this.restoreTriggerAria();
    this.triggerElement = null;
    this.ariaTarget = null;
    super.disconnectedCallback();
  }

  override show(anchor: FloatingAnchor | null = this.triggerElement): void {
    if (this.disabled) return;
    super.show(anchor);
  }

  override toggle(anchor: FloatingAnchor | null = this.triggerElement): void {
    if (this.open) this.hide();
    else this.show(anchor);
  }

  override focus(options?: FocusOptions): void {
    if (this.open) {
      const dialog = this.dialogElement;
      (this.firstFocusable() ?? dialog)?.focus(options);
      return;
    }
    (this.focusableTrigger() ?? this.triggerElement)?.focus(options);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('open') && this.open && !this.anchor) {
      this.anchor = this.findTriggerElement();
    }
    super.willUpdate(changed);
  }

  protected override renderSurface() {
    return html`<div
      part="dialog"
      class="dialog"
      role="dialog"
      id=${this.dialogId}
      tabindex="-1"
      aria-label=${this.accessibleLabel || nothing}
      aria-modal=${this.floating.modal ? 'true' : nothing}
    >
      <slot></slot>
    </div>`;
  }

  protected override render() {
    return html`
      <slot name="trigger" @slotchange=${this.handleTriggerSlotChange}></slot>
      ${renderFloatingSurface(this.floating, { content: this.renderSurface() })}
    `;
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.syncTrigger();

    if (changed.has('disabled') && this.disabled && this.open) this.hide();
    if (changed.has('open') && this.open) {
      void this.updateComplete.then(() => {
        if (this.open) this.focus();
      });
    }
  }

  private get dialogElement(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('[part~="dialog"]') ?? null;
  }

  private get accessibleLabel(): string {
    if (this.ariaLabel) return this.ariaLabel;
    const text = this.triggerElement?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    return text || msg('Dialog', { id: 'popover.label' });
  }

  private get contentChildren(): HTMLElement[] {
    return Array.from(this.children).filter(
      (child): child is HTMLElement =>
        child instanceof HTMLElement && child.getAttribute('slot') !== 'trigger',
    );
  }

  private firstFocusable(): HTMLElement | null {
    for (const child of this.contentChildren) {
      const found = findFocusable(child);
      if (found) return found;
    }
    return null;
  }

  private findTriggerElement(): HTMLElement | null {
    const children = this.children ? Array.from(this.children) : [];
    return (
      children.find(
        (child): child is HTMLElement =>
          child instanceof HTMLElement && child.getAttribute('slot') === 'trigger',
      ) ?? null
    );
  }

  private focusableTrigger(): HTMLElement | null {
    const trigger = this.triggerElement;
    return trigger ? (findFocusable(trigger) ?? trigger) : null;
  }

  private syncTrigger(): void {
    const trigger = this.findTriggerElement();
    if (!trigger) return;

    if (this.triggerElement !== trigger) {
      this.restoreTriggerAria();
      this.triggerElement = trigger;
    }

    const target = findFocusable(trigger) ?? trigger;
    if (this.ariaTarget !== target) {
      this.restoreTriggerAria();
      this.ariaTarget = target;
      this.savedTriggerAria = {
        haspopup: target.getAttribute('aria-haspopup'),
        expanded: target.getAttribute('aria-expanded'),
        controls: target.getAttribute('aria-controls'),
      };
    }

    this.ariaTarget.setAttribute('aria-haspopup', 'dialog');
    this.ariaTarget.setAttribute('aria-expanded', this.open ? 'true' : 'false');
    if (this.open) this.ariaTarget.setAttribute('aria-controls', this.dialogId);
    else this.ariaTarget.removeAttribute('aria-controls');
  }

  private restoreTriggerAria(): void {
    if (this.ariaTarget && this.savedTriggerAria) {
      this.restoreAttribute(this.ariaTarget, 'aria-haspopup', this.savedTriggerAria.haspopup);
      this.restoreAttribute(this.ariaTarget, 'aria-expanded', this.savedTriggerAria.expanded);
      this.restoreAttribute(this.ariaTarget, 'aria-controls', this.savedTriggerAria.controls);
    }
    this.savedTriggerAria = null;
  }

  private restoreAttribute(element: HTMLElement, name: string, value: string | null): void {
    if (value === null) element.removeAttribute(name);
    else element.setAttribute(name, value);
  }

  private readonly handleTriggerSlotChange = (): void => {
    this.syncTrigger();
    this.requestUpdate();
  };

  private readonly handleClick = (event: Event): void => {
    if (this.disabled || this.trigger === 'manual') return;
    const trigger = this.triggerElement;
    if (!trigger || !event.composedPath().includes(trigger)) return;
    event.preventDefault();
    this.toggle();
  };
}

defineElement('lm-popover', LmPopover);

declare global {
  interface HTMLElementTagNameMap {
    'lm-popover': LmPopover;
  }
}
