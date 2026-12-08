import type { ReactiveController, ReactiveControllerHost } from 'lit';

export type ResizeOrientation = 'horizontal' | 'vertical';

export interface ResizableControllerOptions {
  /** Current orientation of the resizable group. */
  orientation: () => ResizeOrientation;
  /** Element measured for the percentage delta. Defaults to the host. */
  origin?: () => HTMLElement | null;
  /** Called on pointerdown before any movement. */
  onStart?: (index: number, event: PointerEvent) => void;
  /** Called on every pointermove with a percentage delta relative to the pair. */
  onResize: (index: number, deltaPercent: number, event: PointerEvent) => void;
  /** Called on pointerup or pointercancel. */
  onEnd?: (index: number, event: PointerEvent) => void;
}

interface ResizeState {
  index: number;
  startX: number;
  startY: number;
  width: number;
  height: number;
  rtl: boolean;
  active: boolean;
}

/**
 * Tracks a pointer resize between two adjacent children.
 *
 * The controller owns only the pointer lifecycle and percentage math. The host
 * decides which children are adjacent and how sizes are clamped and stored.
 */
export class ResizableController implements ReactiveController {
  private readonly host: ReactiveControllerHost & HTMLElement;
  private readonly options: ResizableControllerOptions;
  private state: ResizeState | null = null;

  constructor(host: ReactiveControllerHost & HTMLElement, options: ResizableControllerOptions) {
    this.host = host;
    this.options = options;
    host.addController(this);
  }

  /** Starts a resize for the divider after child `index`. */
  start(index: number, event: PointerEvent): void {
    if (event.button !== 0 || !event.isPrimary) return;
    const origin = this.options.origin?.() ?? this.host;
    const rect = origin.getBoundingClientRect();
    if (rect.width <= 0 && rect.height <= 0) return;

    event.preventDefault();
    this.state = {
      index,
      startX: event.clientX,
      startY: event.clientY,
      width: rect.width,
      height: rect.height,
      rtl: getComputedStyle(origin).direction === 'rtl',
      active: true,
    };
    this.options.onStart?.(index, event);
    document.addEventListener('pointermove', this.handlePointerMove);
    document.addEventListener('pointerup', this.handlePointerEnd);
    document.addEventListener('pointercancel', this.handlePointerEnd);
  }

  hostDisconnected(): void {
    this.destroy();
  }

  destroy(): void {
    this.removeListeners();
    this.state = null;
  }

  private readonly handlePointerMove = (event: PointerEvent): void => {
    const state = this.state;
    if (!state?.active) return;
    const orientation = this.options.orientation();
    const delta =
      orientation === 'horizontal'
        ? (((event.clientX - state.startX) * (state.rtl ? -1 : 1)) / state.width) * 100
        : ((event.clientY - state.startY) / state.height) * 100;
    this.options.onResize(state.index, delta, event);
  };

  private readonly handlePointerEnd = (event: PointerEvent): void => {
    const state = this.state;
    if (!state?.active) return;
    state.active = false;
    this.removeListeners();
    this.options.onEnd?.(state.index, event);
    this.state = null;
  };

  private removeListeners(): void {
    document.removeEventListener('pointermove', this.handlePointerMove);
    document.removeEventListener('pointerup', this.handlePointerEnd);
    document.removeEventListener('pointercancel', this.handlePointerEnd);
  }
}
