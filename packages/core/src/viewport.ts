import type { ReactiveController, ReactiveControllerHost } from 'lit';

export const TABLET_MIN = 700;
export const DESKTOP_MIN = 1100;

export type Viewport = 'desktop' | 'tablet' | 'mobile';
export type ViewportMode = 'auto' | Viewport;

export interface ViewportBreakpoints {
  tabletMin?: number;
  desktopMin?: number;
}

export interface ViewportControllerOptions {
  reflect?: boolean;
  breakpoints?: ViewportBreakpoints;
}

const VIEWPORT_MODES: readonly ViewportMode[] = ['auto', 'desktop', 'tablet', 'mobile'];
const VIEWPORTS: readonly Viewport[] = ['desktop', 'tablet', 'mobile'];

export function isViewportMode(value: unknown): value is ViewportMode {
  return typeof value === 'string' && VIEWPORT_MODES.includes(value as ViewportMode);
}

export function isViewport(value: unknown): value is Viewport {
  return typeof value === 'string' && VIEWPORTS.includes(value as Viewport);
}

export function resolveViewport(
  mode: ViewportMode,
  width: number,
  breakpoints: ViewportBreakpoints = {},
): Viewport {
  if (mode !== 'auto' && isViewport(mode)) return mode;

  const tabletMin = breakpoints.tabletMin ?? TABLET_MIN;
  const desktopMin = breakpoints.desktopMin ?? DESKTOP_MIN;

  if (width < tabletMin) return 'mobile';
  if (width < desktopMin) return 'tablet';
  return 'desktop';
}

type ViewportHost = ReactiveControllerHost & HTMLElement;
export type ViewportListener = (viewport: Viewport, mode: ViewportMode) => void;

export class ViewportController implements ReactiveController {
  private readonly host: ViewportHost;
  private readonly reflect: boolean;
  private readonly breakpoints: ViewportBreakpoints;
  private readonly listeners = new Set<ViewportListener>();

  private currentValue: Viewport = 'desktop';
  private modeValue: ViewportMode = 'auto';

  private observer?: MutationObserver;
  private resizeHandler?: () => void;

  constructor(host: ViewportHost, options: ViewportControllerOptions = {}) {
    this.host = host;
    this.reflect = options.reflect ?? false;
    this.breakpoints = options.breakpoints ?? {};
    host.addController(this);
  }

  get current(): Viewport {
    return this.currentValue;
  }

  get mode(): ViewportMode {
    return this.modeValue;
  }

  subscribe(listener: ViewportListener): () => void {
    this.listeners.add(listener);
    listener(this.currentValue, this.modeValue);
    return () => {
      this.listeners.delete(listener);
    };
  }

  hostConnected(): void {
    if (typeof window === 'undefined') return;

    this.resizeHandler = () => this.update();
    window.addEventListener('resize', this.resizeHandler, { passive: true });

    if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
      this.observer = new MutationObserver(() => this.update());
      this.observer.observe(document.documentElement, {
        attributes: true,
        subtree: true,
        attributeFilter: ['data-viewport', 'data-viewport-mode'],
      });
    }

    this.update();
  }

  hostDisconnected(): void {
    if (typeof window !== 'undefined' && this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
      this.resizeHandler = undefined;
    }
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private viewportElement(): HTMLElement {
    const closest = this.host.closest?.('[data-viewport]');
    return (closest as HTMLElement | null) ?? document.documentElement;
  }

  private update(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const element = this.viewportElement();
    const modeAttribute =
      element.getAttribute('data-viewport-mode') ??
      document.documentElement.getAttribute('data-viewport-mode');
    const mode = isViewportMode(modeAttribute) ? modeAttribute : 'auto';

    const pinned =
      element.getAttribute('data-viewport') ??
      document.documentElement.getAttribute('data-viewport');
    const current = isViewport(pinned)
      ? pinned
      : resolveViewport(mode, window.innerWidth, this.breakpoints);

    const changed = current !== this.currentValue || mode !== this.modeValue;
    this.currentValue = current;
    this.modeValue = mode;

    if (this.reflect) {
      this.host.dataset.viewport = current;
    }

    if (changed) {
      this.host.requestUpdate();
      for (const listener of this.listeners) {
        listener(current, mode);
      }
    }
  }
}
