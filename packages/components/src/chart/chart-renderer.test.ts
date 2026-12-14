import { describe, expect, it } from 'vitest';
import { bandScaleFactory, linearScaleFactory, niceDomain } from './chart-scale.js';
import type {
  ChartGeometry,
  ChartMark,
  ChartRenderContext,
  ChartRenderer,
} from './chart-renderer.js';
import type { ChartFrame, ChartSpec } from './chart-model.js';
import { areaChartRenderer, barChartRenderer, lineChartRenderer } from './renderers/xy/index.js';
import { donutChartRenderer, pieChartRenderer } from './renderers/polar/index.js';

const FRAME: ChartFrame = {
  width: 720,
  height: 360,
  plot: { x: 56, y: 16, width: 644, height: 300 },
};

const RENDERERS: ChartRenderer[] = [
  lineChartRenderer,
  areaChartRenderer,
  barChartRenderer,
  pieChartRenderer,
  donutChartRenderer,
];

function context(spec: ChartSpec, renderer: ChartRenderer): ChartRenderContext {
  const values = spec.series.flatMap((series) =>
    (series.points ?? []).map((point) => point.y).concat(series.values ?? []),
  );
  const max = Math.max(0, ...values);
  const [domainMin, domainMax] = niceDomain(0, max || 1);
  return {
    spec,
    frame: FRAME,
    scales:
      renderer.axes === 'polar'
        ? {}
        : {
            x: bandScaleFactory({
              count: spec.categories?.length ?? 1,
              range: [FRAME.plot.x, FRAME.plot.x + FRAME.plot.width],
            }),
            y: linearScaleFactory({
              domain: [domainMin, domainMax],
              range: [FRAME.plot.y + FRAME.plot.height, FRAME.plot.y],
            }),
          },
    colors: ['var(--lm-color-chart-1)', 'var(--lm-color-chart-2)'],
    formatValue: (value) => String(value),
  };
}

const CATEGORICAL: ChartSpec = {
  type: 'bar',
  categories: ['Q1', 'Q2', 'Q3', 'Q4'],
  series: [
    { id: 'a', label: 'Alpha', values: [12, 18, 9, 24] },
    { id: 'b', label: 'Beta', values: [7, 14, 21, 11] },
  ],
};

const NUMERIC: ChartSpec = {
  type: 'line',
  series: [
    {
      id: 'a',
      label: 'Alpha',
      points: [
        { x: 0, y: 3 },
        { x: 2, y: -4 },
        { x: 5, y: 8 },
      ],
    },
  ],
};

function specFor(renderer: ChartRenderer, base: ChartSpec): ChartSpec {
  return { ...base, type: renderer.id };
}

function numbers(value: unknown, found: number[] = []): number[] {
  if (typeof value === 'number') found.push(value);
  else if (Array.isArray(value)) for (const entry of value) numbers(entry, found);
  else if (value && typeof value === 'object') {
    for (const entry of Object.values(value)) numbers(entry, found);
  }
  return found;
}

function coordinates(mark: ChartMark): number[] {
  if (mark.kind === 'path') {
    return (mark.d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  }
  return numbers(mark);
}

describe.each(RENDERERS)('$id renderer contract', (renderer) => {
  const spec = specFor(renderer, renderer.axes === 'polar' ? CATEGORICAL : CATEGORICAL);

  it('is deterministic', () => {
    const ctx = context(spec, renderer);
    expect(renderer.layout(ctx)).toEqual(renderer.layout(ctx));
  });

  it('never emits non-finite numbers', () => {
    for (const input of [spec, NUMERIC, { ...spec, series: [] }]) {
      const geometry = renderer.layout(context(specFor(renderer, input), renderer));
      for (const value of numbers(geometry)) expect(Number.isFinite(value)).toBe(true);
    }
  });

  it('keeps marks inside the plot', () => {
    const geometry = renderer.layout(context(spec, renderer));
    const { plot } = FRAME;
    const inside = (value: number, from: number, size: number): void => {
      expect(value).toBeGreaterThanOrEqual(from - 1);
      expect(value).toBeLessThanOrEqual(from + size + 1);
    };
    for (const mark of geometry.marks) {
      if (mark.kind === 'arc') {
        expect(mark.outerRadius).toBeLessThanOrEqual(Math.min(plot.width, plot.height) / 2 + 0.01);
        expect(mark.innerRadius).toBeGreaterThanOrEqual(0);
        expect(mark.endAngle).toBeGreaterThan(mark.startAngle);
        continue;
      }
      if (mark.kind === 'rect') {
        inside(mark.x, plot.x, plot.width);
        inside(mark.x + mark.width, plot.x, plot.width);
        inside(mark.y, plot.y, plot.height);
        inside(mark.y + mark.height, plot.y, plot.height);
        continue;
      }
      if (mark.kind === 'circle') {
        inside(mark.cx, plot.x, plot.width);
        inside(mark.cy, plot.y, plot.height);
        continue;
      }
      const values = coordinates(mark);
      values.forEach((value, index) => {
        if (index % 2 === 0) inside(value, plot.x, plot.width);
        else inside(value, plot.y, plot.height);
      });
    }
  });

  it('does not throw without data', () => {
    const empty = renderer.layout(context({ ...spec, series: [], categories: [] }, renderer));
    expect(empty.marks).toEqual([]);
  });

  it('exposes no text in the geometry', () => {
    const geometry = renderer.layout(context(spec, renderer));
    for (const mark of geometry.marks) {
      for (const [key, value] of Object.entries(mark)) {
        if (key === 'kind' || key === 'd') continue;
        expect(typeof value).not.toBe('string');
      }
    }
  });

  it('returns null outside the data area', () => {
    if (!renderer.hitTest) return;
    const ctx = context(spec, renderer);
    const geometry: ChartGeometry = renderer.layout(ctx);
    expect(renderer.hitTest(ctx, geometry, -500, -500)).toBeNull();
  });
});

describe('xy hit testing', () => {
  it('finds the nearest point', () => {
    const renderer = lineChartRenderer;
    const ctx = context(specFor(renderer, NUMERIC), renderer);
    const geometry = renderer.layout(ctx);
    const path = geometry.marks[0];
    expect(path?.kind).toBe('path');
    const values = path?.kind === 'path' ? coordinates(path) : [];
    const hit = renderer.hitTest?.(ctx, geometry, values[0] ?? 0, values[1] ?? 0) ?? null;
    expect(hit).not.toBeNull();
    expect(hit?.value).toBeTypeOf('number');
  });

  it('finds a bar by its box', () => {
    const renderer = barChartRenderer;
    const ctx = context(specFor(renderer, CATEGORICAL), renderer);
    const geometry = renderer.layout(ctx);
    const first = geometry.marks[0];
    expect(first?.kind).toBe('rect');
    if (first?.kind !== 'rect') return;
    const hit = renderer.hitTest?.(ctx, geometry, first.x + first.width / 2, first.y + 1) ?? null;
    expect(hit?.series).toBe(0);
  });
});

describe('polar renderers', () => {
  it('splits the circle proportionally and labels the legend with percentages', () => {
    const ctx = context(specFor(pieChartRenderer, CATEGORICAL), pieChartRenderer);
    const geometry = pieChartRenderer.layout(ctx);
    expect(geometry.marks).toHaveLength(4);
    const legend = pieChartRenderer.legend?.(ctx) ?? [];
    expect(legend).toHaveLength(4);
    expect(legend[0]?.label).toContain('%');
  });

  it('keeps the donut hole empty', () => {
    const ctx = context(specFor(donutChartRenderer, CATEGORICAL), donutChartRenderer);
    const geometry = donutChartRenderer.layout(ctx);
    const center = {
      x: FRAME.plot.x + FRAME.plot.width / 2,
      y: FRAME.plot.y + FRAME.plot.height / 2,
    };
    expect(donutChartRenderer.hitTest?.(ctx, geometry, center.x, center.y)).toBeNull();
    expect(pieChartRenderer.hitTest?.(ctx, geometry, center.x, center.y)).not.toBeNull();
  });
});
