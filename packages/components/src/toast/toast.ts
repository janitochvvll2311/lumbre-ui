import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { toastRegionStyles } from './toast-region.styles.js';
import { toastStyles } from './toast.styles.js';

export type ToastTone = 'neutral' | 'success' | 'warning' | 'danger';
export type ToastPosition =
  'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';
export type ToastCloseReason = 'timeout' | 'close' | 'action' | 'api' | 'queue';

export interface ToastAction {
  /** Visible action label. */
  label: string;
  /** Runs before the toast closes. */
  onSelect: () => void;
}

/** Arbitrary toast body content. */
export type ToastContent = Node | string | readonly (Node | string)[];

export interface ToastOptions {
  /** Plain text message. Not shown when `content` is provided. */
  message?: string;
  /** Arbitrary node, text or list of nodes rendered in the toast body. */
  content?: ToastContent;
  /** Semantic tone. */
  tone?: ToastTone;
  /** Auto-dismiss delay in ms; `0` keeps it open. */
  duration?: number;
  /** Shows the close button. */
  dismissible?: boolean;
  /** Optional single action. */
  action?: ToastAction;
}

/**
 * The internal toast item created by `LmToast.show()`.
 *
 * It is defined as a custom element so the region can manage it. Use `LmToast`
 * to create and dismiss toasts; this class is exported as a type so callers can
 * type the value returned by `show()` and `toasts`.
 */
export class LmToastItem extends LumbreElement {
  static styles = toastStyles;

  static properties = {
    tone: { type: String, reflect: true },
    duration: { type: Number },
    dismissible: { type: Boolean, reflect: true },
    message: { type: String },
  };

  declare tone: ToastTone;
  declare duration: number;
  declare dismissible: boolean;
  declare message: string;
  declare action: ToastAction | null;

  private timer: number | undefined;
  private remaining = 0;
  private startedAt = 0;
  private paused = false;
  private pointerInside = false;
  private focusInside = false;

  constructor() {
    super();
    this.tone = 'neutral';
    this.duration = 5000;
    this.dismissible = true;
    this.message = '';
    this.action = null;
    enableLocaleUpdates(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('open', '');
    this.addEventListener('pointerenter', this.handlePointerEnter);
    this.addEventListener('pointerleave', this.handlePointerLeave);
    this.addEventListener('focusin', this.handleFocusIn);
    this.addEventListener('focusout', this.handleFocusOut);
    this.startFreshTimer();
  }

  override disconnectedCallback(): void {
    this.removeEventListener('pointerenter', this.handlePointerEnter);
    this.removeEventListener('pointerleave', this.handlePointerLeave);
    this.removeEventListener('focusin', this.handleFocusIn);
    this.removeEventListener('focusout', this.handleFocusOut);
    this.clearTimer();
    super.disconnectedCallback();
  }

  /** Closes the toast and emits `lm-close`. */
  dismiss(reason: ToastCloseReason = 'api'): void {
    if (!this.hasAttribute('open')) return;
    this.clearTimer();
    this.removeAttribute('open');
    this.emit('lm-close', { reason });
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.has('duration') && this.hasAttribute('open')) {
      this.startFreshTimer();
    }
  }

  private get roleName(): 'alert' | 'status' {
    return this.tone === 'danger' || this.tone === 'warning' ? 'alert' : 'status';
  }

  private startFreshTimer(): void {
    this.clearTimer();
    this.remaining = this.duration;
    if (!this.paused) this.startTimer();
  }

  private startTimer(): void {
    this.clearTimer();
    if (this.paused || this.duration <= 0 || this.remaining <= 0) return;
    this.startedAt = Date.now();
    this.timer = window.setTimeout(() => {
      this.timer = undefined;
      this.dismiss('timeout');
    }, this.remaining);
  }

  private clearTimer(): void {
    if (this.timer !== undefined) window.clearTimeout(this.timer);
    this.timer = undefined;
  }

  private pause(): void {
    if (this.paused || this.duration <= 0) return;
    this.paused = true;
    this.clearTimer();
    this.remaining = Math.max(0, this.remaining - (Date.now() - this.startedAt));
    this.setAttribute('data-paused', '');
  }

  private resume(): void {
    if (!this.paused) return;
    this.paused = false;
    this.removeAttribute('data-paused');
    if (this.remaining <= 0) {
      this.dismiss('timeout');
      return;
    }
    this.startTimer();
  }

  private readonly handlePointerEnter = (): void => {
    this.pointerInside = true;
    this.pause();
  };

  private readonly handlePointerLeave = (): void => {
    this.pointerInside = false;
    if (!this.focusInside) this.resume();
  };

  private readonly handleFocusIn = (): void => {
    this.focusInside = true;
    this.pause();
  };

  private readonly handleFocusOut = (): void => {
    this.focusInside = false;
    if (!this.pointerInside) this.resume();
  };

  private readonly handleAction = (): void => {
    this.action?.onSelect();
    this.dismiss('action');
  };

  protected render() {
    return html`
      <div part="base" class="base" role=${this.roleName} aria-atomic="true">
        <span part="indicator" class="indicator" aria-hidden="true"></span>
        <div part="content" class="content"><slot>${this.message}</slot></div>
        ${
          this.action
            ? html`<button part="action" class="action" type="button" @click=${this.handleAction}>
                ${this.action.label}
              </button>`
            : nothing
        }
        ${
          this.dismissible
            ? html`<button
                part="close"
                class="close"
                type="button"
                aria-label=${msg('Close', { id: 'toast.close' })}
                @click=${() => this.dismiss('close')}
              >
                ×
              </button>`
            : nothing
        }
      </div>
    `;
  }
}

/**
 * A fixed region that queues and announces toasts.
 *
 * Use `show()` to create a toast. Each toast pauses its timer while hovered or
 * focused and announces through `role="status"` or `role="alert"`.
 *
 * @summary Accessible toast region with a queue and auto-dismiss.
 *
 * @customElement lm-toast
 *
 * @part region - The toast stack wrapper.
 *
 * @cssprop --lm-toast-bg - Toast background.
 * @cssprop --lm-toast-color - Toast text color.
 * @cssprop --lm-toast-border - Toast border color.
 * @cssprop --lm-toast-tone - Accent color derived from the toast tone.
 * @cssprop --lm-toast-link-color - Link color for rich content.
 *
 * @fires lm-close - Emitted when a toast closes. `detail.reason` is the source.
 */
export class LmToast extends LumbreElement {
  static styles = toastRegionStyles;

  static properties = {
    position: { type: String, reflect: true },
    max: { type: Number },
    duration: { type: Number },
    label: { type: String },
  };

  /** Corner or edge where the stack is anchored. */
  declare position: ToastPosition;
  /** Maximum number of visible toasts. */
  declare max: number;
  /** Default auto-dismiss delay for `show()`. */
  declare duration: number;
  /** Accessible name for the region. */
  declare label: string;

  constructor() {
    super();
    this.position = 'bottom-end';
    this.max = 4;
    this.duration = 5000;
    this.label = '';
    enableLocaleUpdates(this);
  }

  /** Visible toasts, oldest first. */
  get toasts(): LmToastItem[] {
    return Array.from(this.children).filter(
      (child): child is LmToastItem => child.localName === 'lm-toast-item',
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('lm-close', this.handleToastClose);
  }

  override disconnectedCallback(): void {
    this.removeEventListener('lm-close', this.handleToastClose);
    super.disconnectedCallback();
  }

  /** Creates and shows a toast. */
  show(options: ToastOptions | string = {}): LmToastItem {
    const config = typeof options === 'string' ? { message: options } : options;
    const item = document.createElement('lm-toast-item') as LmToastItem;
    item.message = config.message ?? '';
    item.tone = config.tone ?? 'neutral';
    item.duration = config.duration ?? this.duration;
    item.dismissible = config.dismissible ?? true;
    item.action = config.action ?? null;
    if (config.content !== undefined) {
      const content = config.content;
      const nodes = (Array.isArray(content) ? content : [content]).filter((node) => node !== '');
      if (nodes.length > 0) item.append(...nodes);
    }
    this.append(item);
    this.trim();
    return item;
  }

  /** Closes every visible toast. */
  dismissAll(reason: ToastCloseReason = 'api'): void {
    for (const item of [...this.toasts]) item.dismiss(reason);
  }

  protected override render() {
    return html`
      <div
        part="region"
        class="region"
        role="region"
        aria-label=${this.label || msg('Notifications', { id: 'toast.region' })}
      >
        <slot></slot>
      </div>
    `;
  }

  private trim(): void {
    const toasts = this.toasts;
    const limit = Math.max(0, this.max);
    for (let index = 0; index < toasts.length - limit; index += 1) {
      toasts[index]?.dismiss('queue');
    }
  }

  private readonly handleToastClose = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || target.localName !== 'lm-toast-item') return;
    target.remove();
  };
}

defineElement('lm-toast-item', LmToastItem);
defineElement('lm-toast', LmToast);

declare global {
  interface HTMLElementTagNameMap {
    'lm-toast': LmToast;
    'lm-toast-item': LmToastItem;
  }
}
