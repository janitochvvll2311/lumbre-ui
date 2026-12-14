/** A numeric point on the x/y plane. */
export interface ChartPoint {
  x: number;
  y: number;
}

/** Non-color cue used to tell series apart. */
export type ChartPattern = 'solid' | 'lines' | 'dots';

/** One plotted series. */
export interface ChartSeries {
  /** Stable identifier; defaults to the index. */
  id?: string;
  /** Human readable name used by the legend and the data table. */
  label: string;
  /** Values for a categorical x axis, one per entry in `categories`. */
  values?: readonly number[];
  /** Points for a numeric or temporal x axis. */
  points?: readonly ChartPoint[];
  /** Series color; defaults to the chart palette. */
  color?: string;
  /** Pattern drawn over the series color. Defaults to `solid`. */
  pattern?: ChartPattern;
}

/** Rectangle in frame coordinates. */
export interface ChartRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The area a renderer draws into. */
export interface ChartFrame {
  width: number;
  height: number;
  plot: ChartRect;
}

/** The normalized chart data handed to renderers and to the data table. */
export interface ChartSpec {
  /** Renderer id, for example `line` or `bar`. */
  type: string;
  series: readonly ChartSeries[];
  /** Labels of the categorical x axis. */
  categories?: readonly string[];
  /** Lower bound of the x domain; ignored when `categories` is set. */
  xMin?: number;
  /** Upper bound of the x domain; ignored when `categories` is set. */
  xMax?: number;
  /** Lower bound of the y domain. */
  yMin?: number;
  /** Upper bound of the y domain. */
  yMax?: number;
}

/** Resolves the id of a series, falling back to its position. */
export function seriesId(series: ChartSeries, index: number): string {
  return series.id ?? `series-${index}`;
}

/** Whether the chart plots categories instead of numeric x values. */
export function isCategorical(spec: ChartSpec): boolean {
  return Array.isArray(spec.categories) && spec.categories.length > 0;
}

/** Converts a series to points, using the category index as x. */
export function seriesPoints(series: ChartSeries, spec: ChartSpec): ChartPoint[] {
  if (series.points && series.points.length > 0) {
    return series.points.filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));
  }
  if (!series.values) return [];
  const points: ChartPoint[] = [];
  for (let index = 0; index < series.values.length; index += 1) {
    const value = series.values[index];
    if (typeof value === 'number' && Number.isFinite(value)) points.push({ x: index, y: value });
  }
  if (!isCategorical(spec)) return points;
  return points;
}

/** Whether the spec has nothing to plot. */
export function isEmptySpec(spec: ChartSpec): boolean {
  return !spec.series.some((series) => seriesPoints(series, spec).length > 0);
}

/** Extracts the finite y values of every series. */
export function collectValues(spec: ChartSpec): number[] {
  const values: number[] = [];
  for (const series of spec.series) {
    for (const point of seriesPoints(series, spec)) values.push(point.y);
  }
  return values;
}

/** Number of x positions, taken from categories or from the longest series. */
export function positionCount(spec: ChartSpec): number {
  if (isCategorical(spec)) return spec.categories?.length ?? 0;
  let count = 0;
  for (const series of spec.series) count = Math.max(count, seriesPoints(series, spec).length);
  return count;
}
