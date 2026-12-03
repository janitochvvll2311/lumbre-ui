import type { ReactiveController, ReactiveControllerHost } from 'lit';

export interface OverlayHost extends ReactiveControllerHost, HTMLElement {}

export interface OverlayControllerOptions {
  onOpen?: () => void;
  onClose?: () => void;
  /** Restore focus to the trigger when the overlay closes. */
  restoreFocus?: boolean;
}

/**
 * Minimal overlay state controller.
 *
 * It owns open/close state and focus restoration. Positioning, modality and
 * scroll locking belong to the presentation layer built in Phase 2.
 */
export class OverlayController implements ReactiveController {
  private readonly host: OverlayHost;
  private readonly options: OverlayControllerOptions;

  private isOpen = false;
  private trigger: HTMLElement | null = null;

  constructor(host: OverlayHost, options: OverlayControllerOptions = {}) {
    this.host = host;
    this.options = options;
    host.addController(this);
  }

  get open(): boolean {
    return this.isOpen;
  }

  show(trigger?: HTMLElement | null): void {
    if (this.isOpen) return;

    this.trigger = trigger ?? (document.activeElement as HTMLElement | null);
    this.isOpen = true;
    this.host.requestUpdate();
    this.options.onOpen?.();
  }

  hide(): void {
    if (!this.isOpen) return;

    this.isOpen = false;
    this.host.requestUpdate();
    this.options.onClose?.();

    if (this.options.restoreFocus ?? true) {
      this.trigger?.focus();
    }
    this.trigger = null;
  }

  toggle(trigger?: HTMLElement | null): void {
    if (this.isOpen) this.hide();
    else this.show(trigger);
  }

  hostDisconnected(): void {
    this.isOpen = false;
    this.trigger = null;
  }
}
