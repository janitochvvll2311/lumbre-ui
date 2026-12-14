/** A resolved axis scale. */
export interface ChartScale {
  /** Maps a domain value (a number, or a band index) to a position. */
  map(value: number): number;
  /** Domain values worth labeling. */
  ticks(count?: number): number[];
  /** Width of one band; only set by band scales. */
  readonly bandwidth?: number;
  /** Distance between two band starts; only set by band scales. */
  readonly step?: number;
}

/** Values a scale factory receives. */
export interface ChartScaleRequest {
  /** Numeric domain for linear scales. */
  domain?: readonly [number, number];
  /** Number of bands for band scales. */
  count?: number;
  /** Output range in frame coordinates. */
  range: readonly [number, number];
  /** Fraction of the band reserved as padding. Defaults to `0.2`. */
  padding?: number;
  /** Requested tick count. */
  tickCount?: number;
}

/** Creates a scale for one axis. */
export type ChartScaleFactory = (request: ChartScaleRequest) => ChartScale;

/** Picks a friendly step for an axis with `count` labels. */
function niceStep(span: number, count: number): number {
  const target = Math.max(1, Math.floor(count));
  const rough = span / target;
  if (!Number.isFinite(rough) || rough <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(rough));
  const normalized = rough / power;
  const factor = normalized >= 7 ? 10 : normalized >= 3 ? 5 : normalized >= 1.5 ? 2 : 1;
  return factor * power;
}

/** Rounds a domain outwards so every tick lands on a friendly number. */
export function niceDomain(min: number, max: number, count = 5): [number, number] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];
  if (min === max) {
    const padding = Math.abs(min) > 1 ? Math.abs(min) * 0.1 : 1;
    return [min - padding, max + padding];
  }
  const step = niceStep(max - min, count);
  return [Math.floor(min / step) * step, Math.ceil(max / step) * step];
}

/** Axis ticks inside `[min, max]`, including zero when it falls inside. */
export function axisTicks(min: number, max: number, count = 5): number[] {
  const [start, end] = niceDomain(min, max, count);
  const step = niceStep(end - start, count);
  const ticks: number[] = [];
  const first = Math.ceil(start / step);
  const last = Math.floor(end / step);
  for (let index = first; index <= last; index += 1) {
    const value = index * step;
    // Normalize -0 to 0 so labels and paths stay stable.
    ticks.push(Object.is(value, -0) ? 0 : value);
  }
  return ticks;
}

/** Linear scale between two numeric bounds. */
export const linearScaleFactory: ChartScaleFactory = (request) => {
  const [domainMin, domainMax] = request.domain ?? [0, 1];
  const [rangeStart, rangeEnd] = request.range;
  const span = domainMax - domainMin || 1;
  return {
    map(value) {
      return rangeStart + ((value - domainMin) / span) * (rangeEnd - rangeStart);
    },
    ticks(count = request.tickCount ?? 5) {
      return axisTicks(domainMin, domainMax, count);
    },
  };
};

/** Band scale that maps a category index to the start of its band. */
export const bandScaleFactory: ChartScaleFactory = (request) => {
  const count = Math.max(1, request.count ?? 1);
  const [rangeStart, rangeEnd] = request.range;
  const padding = Math.min(0.9, Math.max(0, request.padding ?? 0.2));
  const step = (rangeEnd - rangeStart) / count;
  const bandwidth = step * (1 - padding);
  return {
    bandwidth,
    step,
    map(index) {
      return rangeStart + index * step + (step - bandwidth) / 2;
    },
    ticks() {
      return Array.from({ length: count }, (_, index) => index);
    },
  };
};

const scaleFactories = new Map<string, ChartScaleFactory>([
  ['linear', linearScaleFactory],
  ['band', bandScaleFactory],
]);
const scaleListeners = new Set<() => void>();

function notifyScaleListeners(): void {
  for (const listener of scaleListeners) listener();
}

/** Subscribes to scale registry changes. Returns a disposer. */
export function subscribeChartScales(listener: () => void): () => void {
  scaleListeners.add(listener);
  return () => {
    scaleListeners.delete(listener);
  };
}

/**
 * Registers an axis scale for every `lm-chart` instance, for example `log` or
 * `time`. Importing a module never registers anything: the application calls
 * this function during startup.
 */
export function registerChartScale(kind: string, factory: ChartScaleFactory): () => void {
  scaleFactories.set(kind, factory);
  notifyScaleListeners();
  return () => {
    if (scaleFactories.get(kind) === factory) {
      scaleFactories.delete(kind);
      notifyScaleListeners();
    }
  };
}

/** Removes a registered axis scale by kind. */
export function unregisterChartScale(kind: string): boolean {
  const removed = scaleFactories.delete(kind);
  if (removed) notifyScaleListeners();
  return removed;
}

/** Returns the factory registered for `kind`. */
export function getChartScaleFactory(kind: string): ChartScaleFactory | undefined {
  return scaleFactories.get(kind);
}
