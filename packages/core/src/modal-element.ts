import { css, html, nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { createId } from './id.js';
import { LumbreElement } from './lumbre-element.js';
import { lockBodyScroll } from './scroll-lock.js';

export type ModalCloseReason = 'api' | 'escape' | 'backdrop' | 'close';

function deepActiveElement(): Element | null {
  let active = typeof document === 'undefined' ? null : document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

/** Neutral modal surface styles shared by dialogs and drawers. */
export const modalStyles = css`
  :host {
    display: contents;

    --lm-modal-bg: var(--lm-color-surface, #ffffff);
    --lm-modal-color: var(--lm-color-text, #16181d);
    --lm-modal-border: var(--lm-color-border, #dfe3ea);
    --lm-modal-radius: var(--lm-radius-lg, 0.875rem);
    --lm-modal-backdrop: rgb(0 0 0 / 0.45);
    --lm-modal-max-inline: 32rem;
    --lm-modal-max-block: 85dvh;
    --lm-modal-padding: var(--lm-space-5, 1.25rem);
    --lm-modal-gap: var(--lm-space-3, 0.75rem);
    --lm-modal-z: 100;
  }

  .dialog {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    inset: 0;
    inline-size: calc(100% - 2rem);
    max-inline-size: var(--lm-modal-max-inline);
    max-block-size: var(--lm-modal-max-block);
    margin: auto;
    padding: 0;
    overflow: hidden;
    border: 1px solid var(--lm-modal-border);
    border-radius: var(--lm-modal-radius);
    background: var(--lm-modal-bg);
    color: var(--lm-modal-color);
    box-shadow: var(--lm-shadow-lg, 0 24px 64px rgb(0 0 0 / 0.28));
  }

  /* Author display rules override the UA display none for closed dialogs. */
  .dialog:not([open]) {
    display: none;
  }

  .dialog::backdrop {
    background: var(--lm-modal-backdrop);
  }

  .dialog:focus {
    outline: none;
  }

  .header {
    display: flex;
    flex: none;
    align-items: flex-start;
    gap: var(--lm-modal-gap);
    padding: var(--lm-modal-padding) var(--lm-modal-padding) var(--lm-space-2, 0.5rem);
  }

  .title {
    flex: 1;
    min-inline-size: 0;
    margin: 0;
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-lg-size, 1.125rem);
    font-weight: var(--lm-weight-semibold, 600);
    line-height: var(--lm-text-lg-line, 1.625rem);
  }

  .close {
    box-sizing: border-box;
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 2rem;
    block-size: 2rem;
    padding: 0;
    border: 1px solid transparent;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: var(--lm-color-text-muted, #5b6472);
    font: inherit;
    font-size: 1.25rem;
    line-height: 1;
    cursor: pointer;
  }

  .close:hover {
    background: var(--lm-color-surface-sunken, #eceff4);
    color: var(--lm-modal-color);
  }

  .close:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .body {
    flex: 1;
    min-block-size: 0;
    overflow: auto;
    padding: 0 var(--lm-modal-padding) var(--lm-space-2, 0.5rem);
    scrollbar-gutter: stable;
  }

  @supports (-moz-appearance: none) {
    .body {
      scrollbar-width: thin;
      scrollbar-color: var(--lm-scrollbar-thumb, var(--lm-color-border-strong, #c9cfda))
        var(--lm-scrollbar-track, transparent);
    }
  }

  .body::-webkit-scrollbar {
    width: var(--lm-scrollbar-size, 0.5rem);
    height: var(--lm-scrollbar-size, 0.5rem);
  }

  .body::-webkit-scrollbar-track {
    background: var(--lm-scrollbar-track, transparent);
  }

  .body::-webkit-scrollbar-thumb {
    border: 2px solid transparent;
    border-radius: var(--lm-radius-full, 999px);
    background: var(--lm-scrollbar-thumb, var(--lm-color-border-strong, #c9cfda));
    background-clip: content-box;
  }

  .body::-webkit-scrollbar-thumb:hover {
    background: var(--lm-scrollbar-thumb-hover, var(--lm-color-text-muted, #5b6472));
    background-clip: content-box;
  }

  .footer {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--lm-space-2, 0.5rem);
    padding: var(--lm-space-2, 0.5rem) var(--lm-modal-padding) var(--lm-modal-padding);
  }

  .footer[hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: no-preference) {
    .dialog[open] {
      animation: lm-modal-in 160ms ease-out;
    }
  }

  @keyframes lm-modal-in {
    from {
      opacity: 0;
      transform: translateY(0.5rem);
    }
  }

  @media (forced-colors: active) {
    .dialog {
      border: 1px solid CanvasText;
    }

    .close:focus-visible {
      outline-color: Highlight;
    }
  }
`;

/**
 * Shared behavior for native modal surfaces.
 *
 * Uses `<dialog>` for top-layer rendering, inert background and the native
 * focus trap. Subclasses provide the panel structure through `renderPanel()`.
 */
export abstract class LumbreModalElement extends LumbreElement {
  static styles: CSSResultGroup = modalStyles;

  static properties = {
    open: { type: Boolean, reflect: true },
    label: { type: String },
    dismissible: { type: Boolean, reflect: true },
  };

  /** Whether the modal is open. */
  declare open: boolean;
  /** Accessible name used when no `header` content is provided. */
  declare label: string;
  /** Allows Escape, backdrop and the close button to close the modal. */
  declare dismissible: boolean;

  protected readonly titleId = createId('lm-modal');
  private trigger: HTMLElement | null = null;
  private releaseScrollLock?: () => void;
  private hasFooter = false;
  private opened = false;
  private pendingReason: ModalCloseReason | null = null;

  constructor() {
    super();
    this.open = false;
    this.label = '';
    this.dismissible = true;
  }

  /** Label for the built-in close button. */
  protected abstract get closeLabel(): string;

  /** Extra detail for the `lm-open` event. */
  protected openDetail(): Record<string, unknown> {
    return {};
  }

  show(): void {
    if (this.open) return;
    this.trigger = deepActiveElement() as HTMLElement | null;
    this.open = true;
  }

  hide(reason: ModalCloseReason = 'api'): void {
    if (!this.open) return;
    this.requestClose(reason);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.open) this.show();
  }

  override disconnectedCallback(): void {
    this.releaseScrollLock?.();
    this.releaseScrollLock = undefined;
    this.trigger = null;
    this.opened = false;
    this.open = false;
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const dialog = this.dialogElement;
    if (!dialog) return;

    if (this.open && !dialog.open) {
      dialog.showModal();
      this.opened = true;
      this.releaseScrollLock = lockBodyScroll();
      this.emit('lm-open', this.openDetail());
    } else if (!this.open && dialog.open) {
      dialog.close();
    }
  }

  protected override render() {
    return html`
      <dialog
        part="dialog"
        class="dialog"
        aria-modal="true"
        aria-labelledby=${this.titleId}
        tabindex="-1"
        @cancel=${this.handleCancel}
        @close=${this.handleClose}
        @click=${this.handleClick}
        @keydown=${this.handleKeydown}
      >
        <header part="header" class="header">
          <div part="title" class="title" id=${this.titleId}>
            <slot name="header">${this.label}</slot>
          </div>
          ${
            this.dismissible
              ? html`<button
                  part="close"
                  class="close"
                  type="button"
                  aria-label=${this.closeLabel}
                  @click=${this.handleCloseButton}
                >
                  ×
                </button>`
              : nothing
          }
        </header>
        <div part="body" class="body"><slot></slot></div>
        <footer part="footer" class="footer" ?hidden=${!this.hasFooter}>
          <slot name="footer" @slotchange=${this.handleFooterSlotChange}></slot>
        </footer>
      </dialog>
    `;
  }

  protected get dialogElement(): HTMLDialogElement | null {
    return this.renderRoot?.querySelector<HTMLDialogElement>('dialog') ?? null;
  }

  private readonly handleCancel = (event: Event): void => {
    event.preventDefault();
    if (this.dismissible) this.requestClose('escape');
  };

  private readonly handleClick = (event: MouseEvent): void => {
    if (event.target === this.dialogElement && this.dismissible) {
      this.requestClose('backdrop');
    }
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.dismissible) return;
    event.preventDefault();
    this.requestClose('escape');
  };

  private readonly handleCloseButton = (): void => {
    this.requestClose('close');
  };

  private readonly handleClose = (): void => {
    const reason = this.pendingReason ?? 'api';
    this.pendingReason = null;
    this.completeClose(reason);
  };

  private readonly handleFooterSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const hasFooter = slot.assignedNodes({ flatten: true }).length > 0;
    if (hasFooter === this.hasFooter) return;
    this.hasFooter = hasFooter;
    this.requestUpdate();
  };

  private requestClose(reason: ModalCloseReason): void {
    const allowed = this.emit('lm-before-close', { reason }, { cancelable: true }) as CustomEvent<{
      reason: ModalCloseReason;
    }>;
    if (!allowed.defaultPrevented) this.finalizeClose(reason);
  }

  private finalizeClose(reason: ModalCloseReason): void {
    const dialog = this.dialogElement;
    if (dialog?.open) {
      this.pendingReason = reason;
      this.open = false;
      dialog.close();
      return;
    }
    this.completeClose(reason);
  }

  private completeClose(reason: ModalCloseReason): void {
    if (this.opened) {
      this.opened = false;
      this.releaseScrollLock?.();
      this.releaseScrollLock = undefined;
      this.emit('lm-close', { reason });
    }
    if (this.open) this.open = false;
    const trigger = this.trigger;
    this.trigger = null;
    if (trigger?.isConnected) trigger.focus();
  }
}
