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
  private openTimer: number | undefined;
  private closeTimer: number | undefined;

  constructor() {
    super({
      presentation: 'popover',
      placement: 'top',
      offset: 8,
      dismissOnOutsideClick: false,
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
    super.disconnectedCallback();
  }

  override show(anchor = this.triggerElement): void {
    super.show(anchor);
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
        ${this.content}<slot name="content"></slot>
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

    if (changed.has('open')) this.syncDescribedBy();
    if (changed.has('disabled') && this.disabled) this.hide();
  }

  private get triggerElement(): HTMLElement | null {
    return this.firstElementChild instanceof HTMLElement ? this.firstElementChild : null;
  }

  private syncDescribedBy(): void {
    const trigger = this.triggerElement;
    if (!trigger) return;

    if (this.open) {
      trigger.setAttribute('aria-describedby', this.tooltipId);
    } else if (trigger.getAttribute('aria-describedby') === this.tooltipId) {
      trigger.removeAttribute('aria-describedby');
    }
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

    this.openTimer = window.setTimeout(() => this.show(), this.openDelay);
  }

  private scheduleClose(): void {
    this.clearOpenTimer();
    if (!this.open) return;

    if (this.closeDelay <= 0) {
      this.hide();
      return;
    }

    this.closeTimer = window.setTimeout(() => this.hide(), this.closeDelay);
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
