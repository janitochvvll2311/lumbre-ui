import { resolveStickyPoint, type StickyPoint, type StickyPointInput } from './sticky-points.js';

export interface SnapCandidate {
  x: number;
  y: number;
}

/** A two-dimensional point that captures both coordinates when close enough. */
export interface SnapPoint {
  x: number;
  y: number;
  /** Capture radius in coordinate units. Defaults to `threshold`. */
  threshold?: number;
  /** Optional identifier for guides, labels or debugging. */
  id?: string;
}

export type SnappingMode = 'points' | 'axes' | 'both';

export interface SnappingOptions {
  /** Corner or target points. A captured point wins over axis guides. */
  points?: readonly SnapPoint[];
  /** Vertical guides that snap the x coordinate. */
  x?: readonly StickyPointInput[];
  /** Horizontal guides that snap the y coordinate. */
  y?: readonly StickyPointInput[];
  /** Default capture distance for points and guides without their own. */
  threshold?: number;
  /** Which strategies run. Defaults to `both`. */
  mode?: SnappingMode;
}

export interface SnapResult {
  x: number;
  y: number;
  /** Captured two-dimensional point, if any. */
  point: SnapPoint | null;
  /** Captured vertical guide, if no point captured. */
  xGuide: StickyPoint | null;
  /** Captured horizontal guide, if no point captured. */
  yGuide: StickyPoint | null;
  /** Whether any coordinate changed. */
  snapped: boolean;
  snappedX: boolean;
  snappedY: boolean;
}

/**
 * Snaps a two-dimensional candidate to points, per-axis guides, or both.
 *
 * Point snapping takes precedence: when a point captures, both coordinates
 * come from it and axis guides are ignored. Otherwise x and y snap
 * independently to their guides. Coordinates are unit-agnostic, so the same
 * resolver works for pixels, percentages or normalized panel positions.
 */
export function resolveSnap(candidate: SnapCandidate, options: SnappingOptions): SnapResult {
  const x = Number.isFinite(candidate.x) ? candidate.x : 0;
  const y = Number.isFinite(candidate.y) ? candidate.y : 0;
  const mode = options.mode ?? 'both';
  const defaultThreshold = Math.max(0, options.threshold ?? 0);

  if (mode !== 'axes') {
    let best: SnapPoint | null = null;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const point of options.points ?? []) {
      if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) continue;
      const threshold = Number.isFinite(point.threshold)
        ? Math.max(0, point.threshold!)
        : defaultThreshold;
      const distance = Math.hypot(x - point.x, y - point.y);
      if (distance > threshold || distance >= bestDistance) continue;
      best = { ...point, threshold };
      bestDistance = distance;
    }

    if (best) {
      return {
        x: best.x,
        y: best.y,
        point: best,
        xGuide: null,
        yGuide: null,
        snapped: true,
        snappedX: true,
        snappedY: true,
      };
    }
  }

  if (mode === 'points') {
    return {
      x,
      y,
      point: null,
      xGuide: null,
      yGuide: null,
      snapped: false,
      snappedX: false,
      snappedY: false,
    };
  }

  const xResolution = resolveStickyPoint(x, {
    points: options.x ?? [],
    threshold: defaultThreshold,
  });
  const yResolution = resolveStickyPoint(y, {
    points: options.y ?? [],
    threshold: defaultThreshold,
  });

  return {
    x: xResolution.value,
    y: yResolution.value,
    point: null,
    xGuide: xResolution.point,
    yGuide: yResolution.point,
    snapped: xResolution.snapped || yResolution.snapped,
    snappedX: xResolution.snapped,
    snappedY: yResolution.snapped,
  };
}

/**
 * Stateful wrapper around `resolveSnap` for panels and drag interactions.
 *
 * It owns only the options; pointer capture, constraints and rendering remain
 * in the consumer.
 */
export class SnappingController {
  private optionsValue: SnappingOptions;

  constructor(options: SnappingOptions = {}) {
    this.optionsValue = options;
  }

  get options(): SnappingOptions {
    return this.optionsValue;
  }

  setOptions(options: SnappingOptions): void {
    this.optionsValue = options;
  }

  snap(candidate: SnapCandidate): SnapResult {
    return resolveSnap(candidate, this.optionsValue);
  }
}
