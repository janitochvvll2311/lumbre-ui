import type { ChartLegendItem, ChartRenderContext } from '../chart-renderer.js';

/** Minimum opacity so an unvalued cell still reads as part of the surface. */
export const MIN_OPACITY = 0.12;
const LEGEND_BUCKETS = 4;

/** Rounds a coordinate so server and client produce identical markup. */
export function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Maps a value into the sequential opacity range used by heatmaps and geo. */
export function intensity(value: number, min: number, max: number): number {
  const span = max - min;
  if (!Number.isFinite(span) || span <= 0) return 0.65;
  return MIN_OPACITY + ((value - min) / span) * (1 - MIN_OPACITY);
}

/** Builds the sequential legend shared by heatmap and choropleth renderers. */
export function scaleLegend(
  context: ChartRenderContext,
  color: string,
  min: number,
  max: number,
): ChartLegendItem[] {
  const span = max - min;
  return Array.from({ length: LEGEND_BUCKETS }, (_, index) => {
    const fraction = (index + 1) / LEGEND_BUCKETS;
    const value = Number.isFinite(span) && span > 0 ? min + span * fraction : max;
    return {
      id: `scale-${index}`,
      label: context.formatValue(value),
      color,
      opacity: round(intensity(value, min, max)),
    };
  });
}
