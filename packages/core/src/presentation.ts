import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { ViewportController, type Viewport } from './viewport.js';

export type Presentation = 'popover' | 'sheet';
export type PresentationRequest = 'auto' | Presentation;

export interface PresentationControllerOptions {
  /** Explicit presentation. `auto` follows the viewport mode. */
  presentation?: PresentationRequest;
  /**
   * Optional container width below which a sheet is used, in pixels. When
   * omitted, `auto` only uses the viewport mode.
   */
  sheetMinWidth?: number;
  /** Shared viewport controller. One is created when omitted. */
  viewport?: ViewportController;
  /** Element measured for the optional local breakpoint. Defaults to the host. */
  container?: HTMLElement | (() => HTMLElement | null);
  onPresentationChange?: (presentation: Presentation) => void;
}

export interface PresentationHost extends ReactiveControllerHost, HTMLElement {}

export function resolvePresentation(
  request: PresentationRequest,
  viewport: Viewport,
  width: number,
  sheetMinWidth?: number,
): Presentation {
  if (request !== 'auto') return request;
  if (viewport === 'mobile') return 'sheet';
  if (sheetMinWidth !== undefined && width < sheetMinWidth) return 'sheet';
  return 'popover';
}

/**
 * Chooses between an anchored popover and a modal sheet.
 *
 * `auto` uses the viewport mode; container width is only considered when
 * `sheetMinWidth` is set. The effective presentation is reflected as
 * `data-presentation` on the host.
 */
export class PresentationController implements ReactiveController {
  private readonly host: PresentationHost;
  private readonly options: PresentationControllerOptions;
  private readonly viewport: ViewportController;

  private requestedValue: PresentationRequest;
  private currentValue: Presentation = 'popover';
  private width = Number.POSITIVE_INFINITY;

  private unsubscribe?: () => void;
  private observer?: ResizeObserver;

  constructor(host: PresentationHost, options: PresentationControllerOptions = {}) {
    this.host = host;
    this.options = options;
    this.requestedValue = options.presentation ?? 'auto';
    this.viewport = options.viewport ?? new ViewportController(host);
    host.addController(this);
  }

  get requested(): PresentationRequest {
    return this.requestedValue;
  }

  get current(): Presentation {
    return this.currentValue;
  }

  get viewportMode(): Viewport {
    return this.viewport.current;
  }

  setPresentation(presentation: PresentationRequest): void {
    this.requestedValue = presentation;
    this.update();
    this.host.requestUpdate();
  }

  hostConnected(): void {
    if (typeof window === 'undefined') return;

    this.unsubscribe = this.viewport.subscribe(() => this.update());

    if (this.options.sheetMinWidth !== undefined) {
      const container =
        typeof this.options.container === 'function'
          ? this.options.container()
          : (this.options.container ?? this.host);

      if (container && typeof ResizeObserver !== 'undefined') {
        this.observer = new ResizeObserver((entries) => {
          this.width = entries[0]?.contentRect.width ?? container.clientWidth;
          this.update();
        });
        this.observer.observe(container);
        this.width = container.clientWidth;
      }
    }

    this.update();
  }

  hostDisconnected(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private update(): void {
    const next = resolvePresentation(
      this.requestedValue,
      this.viewport.current,
      this.width,
      this.options.sheetMinWidth,
    );

    if (this.host.dataset) this.host.dataset.presentation = next;

    if (next === this.currentValue) return;

    this.currentValue = next;
    this.host.requestUpdate();
    this.options.onPresentationChange?.(next);
  }
}
