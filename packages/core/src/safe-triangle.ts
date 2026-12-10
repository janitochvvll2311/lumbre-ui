import type { Gesture } from './behavior.js';

export interface SafeTrianglePoint {
  /** Horizontal viewport coordinate in pixels. */
  x: number;
  /** Vertical viewport coordinate in pixels. */
  y: number;
}

export interface SafeTriangleRect {
  /** Left edge in viewport pixels. */
  left: number;
  /** Top edge in viewport pixels. */
  top: number;
  /** Right edge in viewport pixels. */
  right: number;
  /** Bottom edge in viewport pixels. */
  bottom: number;
}

export interface SafeTriangleOptions {
  /** Returns the submenu element, or `null` while it is closed. */
  submenu: () => HTMLElement | null;
  /**
   * Whether the submenu is still open. Used to keep tracking while the
   * floating surface has not rendered yet.
   */
  isActive?: () => boolean;
  /** Called when the pointer does not reach the submenu. */
  onClose: () => void;
  /**
   * Called when the pointer reaches the submenu, or when `enter()` is invoked
   * directly after the submenu was opened by other means.
   */
  onEnter?: () => void;
  /** Grace period after leaving the trigger, in milliseconds. Defaults to 50. */
  delay?: number;
}

/** Reads the viewport rectangle of an element. */
export function rectOf(element: Element): SafeTriangleRect {
  const rect = element.getBoundingClientRect();
  return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
}

/** Tests whether a point is inside a viewport rectangle, edges included. */
export function isPointInRect(rect: SafeTriangleRect, point: SafeTrianglePoint): boolean {
  return (
    point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom
  );
}

function cross(origin: SafeTrianglePoint, a: SafeTrianglePoint, b: SafeTrianglePoint): number {
  return (a.x - origin.x) * (b.y - origin.y) - (a.y - origin.y) * (b.x - origin.x);
}

function convexHull(points: SafeTrianglePoint[]): SafeTrianglePoint[] {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  if (sorted.length <= 2) return sorted;

  const lower: SafeTrianglePoint[] = [];
  for (const point of sorted) {
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2]!, lower[lower.length - 1]!, point) <= 0
    ) {
      lower.pop();
    }
    lower.push(point);
  }

  const upper: SafeTrianglePoint[] = [];
  for (let index = sorted.length - 1; index >= 0; index -= 1) {
    const point = sorted[index]!;
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2]!, upper[upper.length - 1]!, point) <= 0
    ) {
      upper.pop();
    }
    upper.push(point);
  }

  lower.pop();
  upper.pop();
  return [...lower, ...upper];
}

function isPointInPolygon(polygon: SafeTrianglePoint[], point: SafeTrianglePoint): boolean {
  let inside = false;
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const a = polygon[index]!;
    const b = polygon[previous]!;
    const intersects =
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x;
    if (intersects) inside = !inside;
  }
  return inside;
}

/**
 * Tests whether a pointer is inside the safe loop formed by the pointer origin
 * and the four corners of the submenu area.
 */
export function isPointInSafeLoop(
  origin: SafeTrianglePoint,
  rect: SafeTriangleRect,
  point: SafeTrianglePoint,
): boolean {
  if (isPointInRect(rect, point)) return true;

  const corners: SafeTrianglePoint[] = [
    { x: rect.left, y: rect.top },
    { x: rect.right, y: rect.top },
    { x: rect.right, y: rect.bottom },
    { x: rect.left, y: rect.bottom },
  ];
  return isPointInPolygon(convexHull([origin, ...corners]), point);
}

/**
 * Keeps a submenu open while the pointer travels from its trigger through the
 * geometric loop to the submenu area.
 *
 * Call `leave()` on the trigger's pointer leave, `enter()` on the submenu's
 * pointer enter and `cancel()` when the pointer returns or the submenu closes.
 * The consumer owns opening and closing the submenu; `onClose` only tells it
 * that the pointer did not reach the submenu in time.
 */
export class SafeTriangleGesture implements Gesture {
  private readonly options: SafeTriangleOptions;
  private origin: SafeTrianglePoint | null = null;
  private lastPoint: SafeTrianglePoint | null = null;
  private timer: number | undefined;
  private tracking = false;
  private expired = false;

  constructor(options: SafeTriangleOptions) {
    this.options = options;
  }

  get active(): boolean {
    return this.tracking;
  }

  /** Starts tracking after the pointer leaves the trigger. */
  leave(point: SafeTrianglePoint): void {
    this.stop();

    this.origin = point;
    this.lastPoint = point;
    this.tracking = true;
    this.expired = false;

    if (typeof document !== 'undefined') {
      document.addEventListener('pointermove', this.handlePointerMove, true);
    }

    if (typeof window === 'undefined') return;
    this.timer = window.setTimeout(() => {
      this.expired = true;
      const submenu = this.options.submenu();
      if (!submenu) {
        if (!this.options.isActive?.()) this.close();
        return;
      }

      const point = this.lastPoint;
      const origin = this.origin;
      if (!point || !origin || (point.x === origin.x && point.y === origin.y)) {
        this.close();
        return;
      }
      if (isPointInRect(rectOf(submenu), point)) {
        this.enter();
        return;
      }
      if (!isPointInSafeLoop(origin, rectOf(submenu), point)) this.close();
    }, this.options.delay ?? 50);
  }

  /** The pointer reached the submenu. */
  enter(): void {
    this.stop();
    this.options.onEnter?.();
  }

  /**
   * Whether a point is inside the submenu area, or inside the safe loop from
   * the current origin. Points inside the submenu are always accepted.
   */
  contains(point: SafeTrianglePoint): boolean {
    if (this.tracking) this.lastPoint = point;
    const submenu = this.options.submenu();
    if (!submenu) return false;
    const rect = rectOf(submenu);
    if (isPointInRect(rect, point)) return true;
    if (!this.tracking || !this.origin) return false;
    return isPointInSafeLoop(this.origin, rect, point);
  }

  /** Cancels tracking without closing, for example when the pointer returns. */
  cancel(): void {
    this.stop();
  }

  destroy(): void {
    this.stop();
  }

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.tracking) return;

    const point = { x: event.clientX, y: event.clientY };
    this.lastPoint = point;

    const submenu = this.options.submenu();
    if (!submenu) {
      if (!this.options.isActive?.()) this.close();
      return;
    }

    if (isPointInRect(rectOf(submenu), point)) {
      this.enter();
      return;
    }

    if (this.expired && this.origin && !isPointInSafeLoop(this.origin, rectOf(submenu), point)) {
      this.close();
    }
  };

  private close(): void {
    this.stop();
    this.options.onClose();
  }

  private stop(): void {
    this.tracking = false;
    this.origin = null;
    this.lastPoint = null;
    this.expired = false;

    if (typeof document !== 'undefined') {
      document.removeEventListener('pointermove', this.handlePointerMove, true);
    }
    if (typeof window !== 'undefined' && this.timer !== undefined) {
      window.clearTimeout(this.timer);
    }
    this.timer = undefined;
  }
}
