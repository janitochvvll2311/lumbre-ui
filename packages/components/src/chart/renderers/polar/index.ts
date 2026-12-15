import { isCategorical, seriesPoints, type ChartSeries } from '../../chart-model.js';
import type {
  ChartGeometry,
  ChartHit,
  ChartLegendItem,
  ChartRenderContext,
  ChartRenderer,
} from '../../chart-renderer.js';

const TAU = Math.PI * 2;
const START = -Math.PI / 2;

interface Slice {
  x: number;
  raw: number;
  value: number;
}

function sliceEntries(context: ChartRenderContext): Slice[] {
  const series = context.spec.series[0];
  if (!series) return [];
  return seriesPoints(series, context.spec).map((point) => ({
    x: point.x,
    raw: point.y,
    value: Math.abs(point.y),
  }));
}

function sliceSeries(context: ChartRenderContext): ChartSeries | undefined {
  return context.spec.series[0];
}

function sliceColor(context: ChartRenderContext, index: number): string {
  const colors = context.colors;
  return colors[index % Math.max(1, colors.length)] ?? 'var(--lm-color-chart-1)';
}

function sliceLabel(context: ChartRenderContext, x: number): string {
  if (isCategorical(context.spec)) return context.spec.categories?.[x] ?? String(x + 1);
  return String(x + 1);
}

function percent(value: number, total: number): string {
  if (total <= 0) return '0%';
  return `${Math.round((value / total) * 100)}%`;
}

function pieGeometry(context: ChartRenderContext, innerRatio: number): ChartGeometry {
  const slices = sliceEntries(context);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  if (total <= 0) return { marks: [] };
  const { plot } = context.frame;
  const cx = plot.x + plot.width / 2;
  const cy = plot.y + plot.height / 2;
  const outerRadius = Math.max(1, Math.min(plot.width, plot.height) / 2);
  const innerRadius = outerRadius * innerRatio;
  const marks: ChartGeometry['marks'] = [];
  let angle = START;
  slices.forEach((slice, index) => {
    if (slice.value <= 0) return;
    const sweep = (slice.value / total) * TAU;
    marks.push({
      kind: 'arc',
      cx,
      cy,
      innerRadius,
      outerRadius,
      startAngle: angle,
      endAngle: angle + sweep,
      series: index,
      fill: sliceColor(context, index),
    });
    angle += sweep;
  });
  return { marks };
}

function pieHit(
  context: ChartRenderContext,
  innerRatio: number,
  x: number,
  y: number,
): ChartHit | null {
  const slices = sliceEntries(context);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  if (total <= 0) return null;
  const { plot } = context.frame;
  const cx = plot.x + plot.width / 2;
  const cy = plot.y + plot.height / 2;
  const outerRadius = Math.max(1, Math.min(plot.width, plot.height) / 2);
  const innerRadius = outerRadius * innerRatio;
  const distance = Math.hypot(x - cx, y - cy);
  if (distance < innerRadius || distance > outerRadius) return null;
  let angle = Math.atan2(y - cy, x - cx);
  if (angle < START) angle += TAU;
  let cursor = START;
  for (let index = 0; index < slices.length; index += 1) {
    const slice = slices[index];
    if (!slice) continue;
    const sweep = (slice.value / total) * TAU;
    if (angle >= cursor && angle < cursor + sweep) {
      return { series: 0, index, dataX: slice.x, value: slice.raw, x, y };
    }
    cursor += sweep;
  }
  return null;
}

function pieLegend(context: ChartRenderContext): ChartLegendItem[] {
  const series = sliceSeries(context);
  if (!series) return [];
  const slices = sliceEntries(context);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  return slices.map((slice, index) => ({
    id: `slice-${index}`,
    label: `${sliceLabel(context, slice.x)} · ${percent(slice.value, total)}`,
    color: sliceColor(context, index),
  }));
}

/** Pie chart renderer. Plots the first series across the categories. */
export const pieChartRenderer: ChartRenderer = {
  id: 'pie',
  axes: 'polar',
  layout: (context) => pieGeometry(context, 0),
  hitTest: (context, _geometry, x, y) => pieHit(context, 0, x, y),
  legend: pieLegend,
};

/** Donut renderer: a pie with a hollow center. */
export const donutChartRenderer: ChartRenderer = {
  id: 'donut',
  axes: 'polar',
  layout: (context) => pieGeometry(context, 0.58),
  hitTest: (context, _geometry, x, y) => pieHit(context, 0.58, x, y),
  legend: pieLegend,
};
