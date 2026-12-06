import { html, nothing, type PropertyValues } from 'lit';
import {
  createId,
  defineElement,
  floatingStyles,
  LumbreOverlayElement,
  renderFloatingSurface,
} from '@lumbre-ui/core';
import { tooltipStyles } from './tooltip.styles.js';

export type TooltipTrigger = 'hover' | 'focus' | 'click' | 'manual';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface AriaElementReflection {
  ariaDescribedByElements?: Element[];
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
 * A host like `lm-button` is not focusable itself: its internal `<button>` is.
 * The description must be applied there for assistive technology to expose it.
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

function supportsElementReflection(element: HTMLElement): boolean {
  return 'ariaDescribedByElements' in element;
}

function idsOf(element: HTMLElement): string[] {
  return (element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
}

/**
 * A short, non-modal description anchored to its trigger.
 *
 * @summary Accessible tooltip with hover, focus and touch triggers.
 *
 * @customElement lm-tooltip
 *
 * @slot - The trigger element.
 * @slot content - Rich tooltip content. Takes precedence over `content`.
 *
 * @part tooltip - The tooltip surface.
 *
 * @cssprop --lm-tooltip-bg - Tooltip background.
 * @cssprop --lm-tooltip-color - Tooltip text color.
 * @cssprop --lm-tooltip-border - Tooltip border color.
 */
export class LmTooltip extends LumbreOverlayElement {
  static styles = [floatingStyles, tooltipStyles];

  static properties = {
    ...LumbreOverlayElement.properties,
    content: { type: String },
    trigger: { type: String, reflect: true },
    openDelay: { type: Number, attribute: 'open-delay' },
    closeDelay: { type: Number, attribute: 'close-delay' },
    disabled: { type: Boolean, reflect: true },
  };

  /** Plain-text tooltip content. */
  declare content: string;
  /** Interaction that opens the tooltip. */
  declare trigger: TooltipTrigger;
  /** Delay before opening, in milliseconds. */
  declare openDelay: number;
  /** Delay before closing, in milliseconds. */
  declare closeDelay: number;
  /** Disables the tooltip. */
  declare disabled: boolean;

  private readonly tooltipId = createId('lm-tooltip');
  private readonly descriptionId = `${this.tooltipId}-description`;
  private openTimer: number | undefined;
  private closeTimer: number | undefined;
  private description: HTMLElement | null = null;
  private describedTarget: HTMLElement | null = null;

  constructor() {
    super({
      presentation: 'popover',
      placement: 'top',
      offset: 8,
      dismissOnOutsideClick: true,
      restoreFocus: false,
      focusOnOpen: false,
      trapFocus: false,
    });

    this.content = '';
    this.trigger = 'hover';
    this.openDelay = 150;
    this.closeDelay = 100;
    this.disabled = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('pointerenter', this.handlePointerEnter);
    this.addEventListener('pointerleave', this.handlePointerLeave);
    this.addEventListener('focusin', this.handleFocusIn);
    this.addEventListener('focusout', this.handleFocusOut);
    this.addEventListener('click', this.handleClick);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('pointerenter', this.handlePointerEnter);
    this.removeEventListener('pointerleave', this.handlePointerLeave);
    this.removeEventListener('focusin', this.handleFocusIn);
    this.removeEventListener('focusout', this.handleFocusOut);
    this.removeEventListener('click', this.handleClick);
    this.clearTimers();
    this.releaseDescription();
    this.description?.remove();
    this.description = null;
    super.disconnectedCallback();
  }

  override show(anchor = this.triggerElement): void {
    super.show(anchor);
  }

  override hide(): void {
    this.clearTimers();
    super.hide();
    this.releaseDescription();
  }

  protected override renderSurface() {
    return html`
      <div
        part="tooltip"
        class="tooltip"
        role="tooltip"
        id=${this.tooltipId}
        aria-label=${this.content || nothing}
      >
        ${this.content ? this.content : html`<slot name="content"></slot>`}
      </div>
    `;
  }

  protected override render() {
    return html`
      <slot></slot>
      ${renderFloatingSurface(this.floating, { content: this.renderSurface() })}
    `;
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);

    if (changed.has('disabled') && this.disabled) {
      this.clearTimers();
      if (this.open) this.hide();
    }

    if (changed.has('open') || changed.has('content') || changed.has('disabled')) {
      this.syncDescription();
    }
  }

  private get triggerElement(): HTMLElement | null {
    return this.firstElementChild instanceof HTMLElement ? this.firstElementChild : null;
  }

  private get descriptionText(): string {
    if (this.content) return this.content;
    return this.querySelector<HTMLElement>('[slot="content"]')?.textContent?.trim() ?? '';
  }

  private ensureDescription(): HTMLElement | null {
    if (typeof document === 'undefined' || !document.body) return null;
    if (this.description?.isConnected) return this.description;

    const description = document.createElement('span');
    description.id = this.descriptionId;
    description.dataset.lmTooltipDescription = '';
    description.hidden = true;
    document.body.append(description);
    this.description = description;
    return description;
  }

  private syncDescription(): void {
    if (!this.open || this.disabled) {
      this.releaseDescription();
      return;
    }

    const trigger = this.triggerElement;
    const description = this.ensureDescription();
    if (!trigger || !description) return;

    description.textContent = this.descriptionText;

    const target = findFocusable(trigger) ?? trigger;
    if (this.describedTarget && this.describedTarget !== target) this.releaseDescription();
    this.describedTarget = target;
    this.describe(target, description);
  }

  private describe(target: HTMLElement, description: HTMLElement): void {
    const sameTree = target.getRootNode() === description.getRootNode();

    // IDREFs cannot cross a shadow boundary. Element reflection can reference
    // outward to the document tree, so it is the fallback for hosts whose real
    // focusable element lives in another shadow root (for example `lm-button`).
    if (sameTree || !supportsElementReflection(target)) {
      const ids = idsOf(target);
      if (!ids.includes(description.id)) ids.push(description.id);
      target.setAttribute('aria-describedby', ids.join(' '));
      return;
    }

    const reflected = target as HTMLElement & AriaElementReflection;
    const current = reflected.ariaDescribedByElements ?? [];
    if (!current.includes(description)) {
      reflected.ariaDescribedByElements = [...current, description];
    }
  }

  private releaseDescription(): void {
    const target = this.describedTarget;
    const description = this.description;
    this.describedTarget = null;
    if (!target || !description) return;

    const sameTree = target.getRootNode() === description.getRootNode();
    if (sameTree || !supportsElementReflection(target)) {
      const ids = idsOf(target).filter((id) => id !== description.id);
      if (ids.length > 0) target.setAttribute('aria-describedby', ids.join(' '));
      else target.removeAttribute('aria-describedby');
      return;
    }

    const reflected = target as HTMLElement & AriaElementReflection;
    const current = reflected.ariaDescribedByElements ?? [];
    reflected.ariaDescribedByElements = current.filter((element) => element !== description);
  }

  private readonly handlePointerEnter = (): void => {
    if (this.disabled || this.trigger !== 'hover') return;
    this.scheduleOpen();
  };

  private readonly handlePointerLeave = (): void => {
    if (this.trigger !== 'hover') return;
    this.scheduleClose();
  };

  private readonly handleFocusIn = (): void => {
    if (this.disabled || this.trigger === 'click' || this.trigger === 'manual') return;
    this.scheduleOpen();
  };

  private readonly handleFocusOut = (): void => {
    if (this.trigger === 'click' || this.trigger === 'manual') return;
    this.scheduleClose();
  };

  private readonly handleClick = (): void => {
    if (this.disabled || this.trigger !== 'click') return;
    this.toggle(this.triggerElement);
  };

  private scheduleOpen(): void {
    this.clearTimers();
    if (this.open) return;

    if (this.openDelay <= 0) {
      this.show();
      return;
    }

    this.openTimer = window.setTimeout(() => {
      this.openTimer = undefined;
      if (this.disabled || !this.isConnected) return;
      this.show();
    }, this.openDelay);
  }

  private scheduleClose(): void {
    this.clearOpenTimer();
    if (!this.open) return;

    if (this.closeDelay <= 0) {
      this.hide();
      return;
    }

    this.closeTimer = window.setTimeout(() => {
      this.closeTimer = undefined;
      this.hide();
    }, this.closeDelay);
  }

  private clearOpenTimer(): void {
    if (this.openTimer === undefined) return;
    window.clearTimeout(this.openTimer);
    this.openTimer = undefined;
  }

  private clearTimers(): void {
    this.clearOpenTimer();
    if (this.closeTimer !== undefined) {
      window.clearTimeout(this.closeTimer);
      this.closeTimer = undefined;
    }
  }
}

defineElement('lm-tooltip', LmTooltip);

declare global {
  interface HTMLElementTagNameMap {
    'lm-tooltip': LmTooltip;
  }
}
