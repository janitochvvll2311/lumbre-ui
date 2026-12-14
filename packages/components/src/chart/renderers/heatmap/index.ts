import { collectValues, isCategorical, seriesPoints } from '../../chart-model.js';
import type {
  ChartGeometry,
  ChartHit,
  ChartLegendItem,
  ChartMark,
  ChartRenderContext,
  ChartRenderer,
} from '../../chart-renderer.js';
import { MIN_OPACITY, intensity, round, scaleLegend } from '../scale.js';

const CELL_GAP = 1.5;

interface HeatCell {
  series: number;
  index: number;
  value: number;
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
}

function domain(context: ChartRenderContext): { min: number; max: number } {
  const values = collectValues(context.spec);
  if (values.length === 0) return { min: 0, max: 0 };
  return { min: Math.min(...values), max: Math.max(...values) };
}

function cells(context: ChartRenderContext): HeatCell[] {
  const { spec, scales, frame } = context;
  const x = scales.x;
  const categories = spec.categories ?? [];
  if (!x || !isCategorical(spec) || categories.length === 0 || spec.series.length === 0) {
    return [];
  }
  const { min, max } = domain(context);
  const rowHeight = frame.plot.height / spec.series.length;
  const width = x.bandwidth ?? 0;
  const result: HeatCell[] = [];

  spec.series.forEach((series, seriesIndex) => {
    seriesPoints(series, spec).forEach((point) => {
      if (point.x < 0 || point.x >= categories.length) return;
      result.push({
        series: seriesIndex,
        index: point.x,
        value: point.y,
        x: x.map(point.x),
        y: frame.plot.y + seriesIndex * rowHeight,
        width,
        height: rowHeight,
        opacity: Math.max(MIN_OPACITY, intensity(point.y, min, max)),
      });
    });
  });
  return result;
}

function cellMark(cell: HeatCell, fill: string): ChartMark {
  return {
    kind: 'rect',
    x: round(cell.x + CELL_GAP),
    y: round(cell.y + CELL_GAP),
    width: round(Math.max(1, cell.width - CELL_GAP * 2)),
    height: round(Math.max(1, cell.height - CELL_GAP * 2)),
    series: cell.series,
    opacity: round(cell.opacity),
    fill,
  };
}

function heatLegend(context: ChartRenderContext): ChartLegendItem[] {
  const { min, max } = domain(context);
  const color = context.colors[0] ?? 'var(--lm-color-chart-1)';
  return scaleLegend(context, color, min, max);
}

/**
 * Heatmap renderer: a categorical matrix of series rows and category columns.
 *
 * Cell color is the first series color at an opacity derived from the value, so
 * the scale follows the theme. The element keeps the accessible table, which
 * lists every raw value by row and category.
 */
export const heatmapChartRenderer: ChartRenderer = {
  id: 'heatmap',
  axes: 'matrix',
  test: isCategorical,
  layout(context: ChartRenderContext): ChartGeometry {
    const fill = context.colors[0] ?? 'var(--lm-color-chart-1)';
    return { marks: cells(context).map((cell) => cellMark(cell, fill)) };
  },
  hitTest(context, _geometry, x, y): ChartHit | null {
    const match = cells(context).find(
      (cell) => x >= cell.x && x <= cell.x + cell.width && y >= cell.y && y <= cell.y + cell.height,
    );
    if (!match) return null;
    return {
      series: match.series,
      index: match.index,
      value: match.value,
      x,
      y,
    };
  },
  legend: heatLegend,
};
