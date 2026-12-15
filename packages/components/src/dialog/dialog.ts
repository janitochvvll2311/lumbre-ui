import type { PropertyValues } from 'lit';
import { defineElement, ViewportController } from '@lumbre-ui/core';
import { LumbreModalElement, modalStyles } from '@lumbre-ui/core/modal';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { dialogStyles } from './dialog.styles.js';

export type DialogLayout = 'dialog' | 'task' | 'fullscreen';

/**
 * A modal dialog with a native `<dialog>` surface.
 *
 * `dialog` is a centered decision surface. `task` grows on desktop and becomes
 * fullscreen on mobile or in a container below 40rem. `fullscreen` is an
 * explicit variant. Bottom sheets live in `lm-drawer` with
 * `placement="bottom"`.
 *
 * @summary Adaptive modal dialog with focus trap, scroll lock and Escape.
 *
 * @customElement lm-dialog
 *
 * @slot - Dialog body.
 * @slot header - Header content. Takes precedence over `label`.
 * @slot footer - Footer actions.
 *
 * @part dialog - The native dialog surface.
 * @part header - The header wrapper.
 * @part title - The title element.
 * @part close - The close button.
 * @part body - The body wrapper.
 * @part footer - The footer wrapper.
 *
 * @cssprop --lm-dialog-max-inline - Maximum width for dialog/task layouts.
 * @cssprop --lm-dialog-max-block - Maximum height.
 *
 * @fires lm-open - Emitted when the dialog opens. `detail.layout` is effective.
 * @fires lm-before-close - Cancelable before closing. `detail.reason` is the source.
 * @fires lm-close - Emitted when the dialog closes. `detail.reason` is the source.
 */
export class LmDialog extends LumbreModalElement {
  static styles = [modalStyles, dialogStyles];

  static properties = {
    ...LumbreModalElement.properties,
    layout: { type: String, reflect: true },
  };

  /** Requested layout. */
  declare layout: DialogLayout;

  private readonly viewport = new ViewportController(this);
  private containerWidth = Number.POSITIVE_INFINITY;
  private observer?: ResizeObserver;

  constructor() {
    super();
    this.layout = 'dialog';
    enableLocaleUpdates(this);
  }

  /** Effective layout after the mobile/container fallback. */
  get resolvedLayout(): DialogLayout {
    if (this.layout !== 'task') return this.layout;
    if (this.viewport.current === 'mobile') return 'fullscreen';
    return this.containerWidth < 640 ? 'fullscreen' : 'task';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const container = this.parentElement;
    if (container && typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver((entries) => {
        this.containerWidth = entries[0]?.contentRect.width ?? container.clientWidth;
        this.requestUpdate();
      });
      this.observer.observe(container);
      this.containerWidth = container.clientWidth;
    }
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    super.disconnectedCallback();
  }

  protected override get closeLabel(): string {
    return msg('Close', { id: 'dialog.close' });
  }

  protected override openDetail(): Record<string, unknown> {
    return { layout: this.resolvedLayout };
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.dataset.layout = this.resolvedLayout;
  }
}

defineElement('lm-dialog', LmDialog);

declare global {
  interface HTMLElementTagNameMap {
    'lm-dialog': LmDialog;
  }
}
