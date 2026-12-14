import { isCategorical, seriesPoints, type ChartPoint } from '../../chart-model.js';
import type {
  ChartGeometry,
  ChartHit,
  ChartMark,
  ChartRenderContext,
  ChartRenderer,
} from '../../chart-renderer.js';

interface Positioned {
  point: ChartPoint;
  x: number;
  y: number;
}

function positionSeries(context: ChartRenderContext): Positioned[][] {
  const { scales, spec } = context;
  const x = scales.x;
  const y = scales.y;
  if (!x || !y) return [];
  return spec.series.map((series) =>
    seriesPoints(series, spec).map((point) => ({
      point,
      x: x.map(point.x),
      y: y.map(point.y),
    })),
  );
}

/** Rounds a coordinate so server and client produce identical markup. */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function linePath(points: Positioned[]): string {
  if (points.length === 0) return '';
  return points
    .map((entry, index) => `${index === 0 ? 'M' : 'L'}${round(entry.x)} ${round(entry.y)}`)
    .join(' ');
}

function nearestIndex(series: Positioned[], x: number, y: number): number {
  let best = -1;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let index = 0; index < series.length; index += 1) {
    const entry = series[index];
    if (!entry) continue;
    const distance = Math.hypot(entry.x - x, entry.y - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index;
    }
  }
  return best;
}

function hitFor(
  context: ChartRenderContext,
  positioned: Positioned[][],
  x: number,
  y: number,
): ChartHit | null {
  let best: ChartHit | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  positioned.forEach((series, seriesIndex) => {
    const index = nearestIndex(series, x, y);
    if (index < 0) return;
    const entry = series[index];
    if (!entry) return;
    const distance = Math.hypot(entry.x - x, entry.y - y);
    if (distance >= bestDistance) return;
    bestDistance = distance;
    best = {
      series: seriesIndex,
      index,
      value: entry.point.y,
      x: entry.x,
      y: entry.y,
    };
  });
  const tolerance = Math.max(24, context.frame.plot.width / 12);
  return bestDistance <= tolerance ? best : null;
}

function lineLayout(context: ChartRenderContext, closed: boolean): ChartGeometry {
  const bases = positionSeries(context);
  const bottom = context.frame.plot.y + context.frame.plot.height;
  const marks: ChartMark[] = [];
  bases.forEach((points, series) => {
    if (points.length === 0) return;
    const line = linePath(points);
    if (closed) {
      const first = points[0];
      const last = points[points.length - 1];
      if (!first || !last) return;
      marks.push({
        kind: 'path',
        d: `${line} L${round(last.x)} ${round(bottom)} L${round(first.x)} ${round(bottom)} Z`,
        series,
        closed: true,
      });
      return;
    }
    marks.push({ kind: 'path', d: line, series });
  });
  return { marks };
}

/** Line chart renderer. */
export const lineChartRenderer: ChartRenderer = {
  id: 'line',
  axes: 'xy',
  layout: (context) => lineLayout(context, false),
  hitTest(context, _geometry, x, y) {
    return hitFor(context, positionSeries(context), x, y);
  },
};

/** Area chart renderer: a line closed against the plot baseline. */
export const areaChartRenderer: ChartRenderer = {
  id: 'area',
  axes: 'xy',
  layout: (context) => lineLayout(context, true),
  hitTest(context, _geometry, x, y) {
    return hitFor(context, positionSeries(context), x, y);
  },
};

function barGeometry(context: ChartRenderContext): {
  marks: ChartMark[];
  boxes: Array<ChartHit & { width: number; height: number }>;
} {
  const { scales, spec } = context;
  const x = scales.x;
  const y = scales.y;
  const marks: ChartMark[] = [];
  const boxes: Array<ChartHit & { width: number; height: number }> = [];
  if (!x || !y) return { marks, boxes };
  const categorical = isCategorical(spec);
  const seriesCount = spec.series.length;
  const slot = categorical ? (x.bandwidth ?? 0) : Math.max(1, (x.step ?? 1) * 0.2);
  const groupWidth = categorical ? slot : slot * seriesCount;
  const barWidth = Math.max(1, groupWidth / Math.max(1, seriesCount));
  const baseline = Math.min(
    Math.max(y.map(0), context.frame.plot.y),
    context.frame.plot.y + context.frame.plot.height,
  );

  spec.series.forEach((series, seriesIndex) => {
    seriesPoints(series, spec).forEach((point, index) => {
      const center = categorical ? x.map(index) + (x.bandwidth ?? 0) / 2 : x.map(point.x);
      const start = center - groupWidth / 2 + seriesIndex * barWidth;
      const value = y.map(point.y);
      const top = Math.min(value, baseline);
      const height = Math.abs(value - baseline);
      const box = {
        series: seriesIndex,
        index,
        value: point.y,
        x: start,
        y: top,
        width: barWidth,
        height,
      };
      boxes.push(box);
      marks.push({
        kind: 'rect',
        x: round(start),
        y: round(top),
        width: round(barWidth),
        height: round(height),
        series: seriesIndex,
      });
    });
  });
  return { marks, boxes };
}

/** Bar chart renderer with grouped series. */
export const barChartRenderer: ChartRenderer = {
  id: 'bar',
  axes: 'xy',
  layout: (context) => ({ marks: barGeometry(context).marks }),
  hitTest(context, _geometry, x, y) {
    const { boxes } = barGeometry(context);
    const match = boxes.find(
      (box) => x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height,
    );
    return match ?? null;
  },
};
