/** A value that captures the pointer when it moves close enough. */
export interface StickyPoint {
  /** Target value, in the same units as the candidate. */
  value: number;
  /**
   * Capture distance around `value`, in the same units. Defaults to the
   * options' `threshold`; a threshold of `0` only captures exact values.
   */
  threshold?: number;
  /** Optional identifier for feedback such as guides or labels. */
  id?: string;
}

export type StickyPointInput = number | StickyPoint;

export interface StickyPointOptions {
  /** Sticky points, sorted or unsorted. Numbers use the default threshold. */
  points: readonly StickyPointInput[];
  /** Default capture distance for points without their own threshold. */
  threshold?: number;
  /** Lower bound for the candidate and the sticky targets. */
  min?: number;
  /** Upper bound for the candidate and the sticky targets. */
  max?: number;
  /** Quantizes the candidate when no sticky point captures. */
  step?: number;
}

export interface StickyPointResolution {
  /** Resolved value after sticky snapping and optional quantization. */
  value: number;
  /** Captured point, if any. */
  point: StickyPoint | null;
  /** Whether a sticky point captured the value. */
  snapped: boolean;
}

function clamp(value: number, min?: number, max?: number): number {
  let result = value;
  if (min !== undefined) result = Math.max(min, result);
  if (max !== undefined) result = Math.min(max, result);
  return result;
}

/** Normalizes point inputs into finite points with non-negative thresholds. */
export function normalizeStickyPoints(
  points: readonly StickyPointInput[],
  defaultThreshold = 0,
): StickyPoint[] {
  const normalized: StickyPoint[] = [];
  for (const input of points) {
    const point = typeof input === 'number' ? { value: input } : input;
    if (!Number.isFinite(point.value)) continue;
    const threshold = Number.isFinite(point.threshold)
      ? Math.max(0, point.threshold!)
      : Math.max(0, defaultThreshold);
    normalized.push({
      value: point.value,
      threshold,
      ...(point.id !== undefined ? { id: point.id } : {}),
    });
  }
  return normalized;
}

/**
 * Resolves a candidate against arbitrary sticky points.
 *
 * The closest capturing point wins; when two points capture at the same
 * distance, the lower value wins. Sticky points outside `min`/`max` are
 * ignored. If no point captures, an optional `step` quantizes from `min`
 * (or `0` when `min` is omitted).
 *
 * The same function works for slider values and for arbitrary panel positions
 * expressed in pixels, percentages or normalized units.
 */
export function resolveStickyPoint(
  candidate: number,
  options: StickyPointOptions,
): StickyPointResolution {
  let value = Number.isFinite(candidate) ? candidate : (options.min ?? 0);
  value = clamp(value, options.min, options.max);

  let best: StickyPoint | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const point of normalizeStickyPoints(options.points, options.threshold ?? 0)) {
    if (options.min !== undefined && point.value < options.min) continue;
    if (options.max !== undefined && point.value > options.max) continue;

    const distance = Math.abs(value - point.value);
    if (distance > (point.threshold ?? 0)) continue;
    if (distance < bestDistance || (distance === bestDistance && point.value < best!.value)) {
      best = point;
      bestDistance = distance;
    }
  }

  if (best) {
    return { value: best.value, point: best, snapped: true };
  }

  const step = options.step;
  if (step !== undefined && Number.isFinite(step) && step > 0) {
    const base = options.min ?? 0;
    value = base + Math.round((value - base) / step) * step;
    value = clamp(value, options.min, options.max);
  }

  return { value, point: null, snapped: false };
}
