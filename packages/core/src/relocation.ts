import type { Gesture } from './behavior.js';

export type RelocationCancelReason = 'escape' | 'pointercancel';

export interface RelocationGestureOptions<T extends HTMLElement> {
  /** Returns the drop target at viewport coordinates. */
  targetAtPoint: (x: number, y: number) => T | null;
  /** Pixels before a relocation starts. Defaults to 4. */
  threshold?: number;
  /** Called when a relocation gesture starts. */
  onStart?: (event: PointerEvent) => void;
  /** Called when the drop target changes. */
  onTargetChange?: (target: T | null, previous: T | null, event?: PointerEvent) => void;
  /** Called on every pointer move with the current target. */
  onMove?: (target: T | null, event: PointerEvent) => void;
  /** Called on pointerup. The target is `null` outside a valid destination. */
  onDrop: (target: T | null, event: PointerEvent) => void;
  /** Called when Escape or pointercancel aborts the gesture. */
  onCancel?: (reason: RelocationCancelReason, event: Event) => void;
}

/**
 * Tracks a relocation gesture and resolves its drop target.
 *
 * The controller owns pointer and Escape handling. The host decides what is
 * being moved, which elements are valid targets, and what happens on drop.
 */
export class RelocationGesture<T extends HTMLElement> implements Gesture {
  private readonly options: RelocationGestureOptions<T>;
  private activeState = false;
  private started = false;
  private startX = 0;
  private startY = 0;
  private target: T | null = null;

  constructor(options: RelocationGestureOptions<T>) {
    this.options = options;
  }

  /** Whether a relocation gesture is currently in progress. */
  get active(): boolean {
    return this.activeState;
  }

  /** Starts a relocation gesture. */
  start(event: PointerEvent): void {
    if (event.button !== 0 || !event.isPrimary || this.activeState) return;
    event.preventDefault();
    this.activeState = true;
    this.started = false;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.target = null;
    document.addEventListener('pointermove', this.handlePointerMove);
    document.addEventListener('pointerup', this.handlePointerUp);
    document.addEventListener('pointercancel', this.handlePointerCancel);
    document.addEventListener('keydown', this.handleKeydown, true);
  }

  destroy(): void {
    this.activeState = false;
    this.started = false;
    this.target = null;
    this.removeListeners();
  }

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.activeState) return;
    if (!this.started) {
      const distance = Math.hypot(event.clientX - this.startX, event.clientY - this.startY);
      if (distance < (this.options.threshold ?? 4)) return;
      this.started = true;
      this.options.onStart?.(event);
    }
    const next = this.options.targetAtPoint(event.clientX, event.clientY);
    this.options.onMove?.(next, event);
    if (next === this.target) return;
    const previous = this.target;
    this.target = next;
    this.options.onTargetChange?.(next, previous, event);
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (!this.activeState) return;
    const target = this.target;
    const started = this.started;
    this.activeState = false;
    this.started = false;
    this.removeListeners();
    this.target = null;
    if (started) this.options.onDrop(target, event);
  };

  private readonly handlePointerCancel = (event: PointerEvent): void => {
    if (!this.activeState) return;
    const started = this.started;
    this.activeState = false;
    this.started = false;
    this.removeListeners();
    const target = this.target;
    this.target = null;
    if (!started) return;
    this.options.onCancel?.('pointercancel', event);
    this.options.onTargetChange?.(null, target);
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (!this.activeState || event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    const started = this.started;
    this.activeState = false;
    this.started = false;
    this.removeListeners();
    const target = this.target;
    this.target = null;
    if (!started) return;
    this.options.onCancel?.('escape', event);
    this.options.onTargetChange?.(null, target);
  };

  private removeListeners(): void {
    document.removeEventListener('pointermove', this.handlePointerMove);
    document.removeEventListener('pointerup', this.handlePointerUp);
    document.removeEventListener('pointercancel', this.handlePointerCancel);
    document.removeEventListener('keydown', this.handleKeydown, true);
  }
}
