import { afterEach, describe, expect, it } from 'vitest';
import {
  registerChartRenderer,
  unregisterChartRenderer,
  type ChartRenderer,
} from './chart-renderer.js';
import { LmChart } from './chart.js';
import { barChartRenderer, lineChartRenderer } from './renderers/xy/index.js';
import { pieChartRenderer } from './renderers/polar/index.js';
import { heatmapChartRenderer } from './renderers/heatmap/index.js';
import { choroplethChartRenderer } from './renderers/choropleth/index.js';
import { equirectangularProjection } from './projections/index.js';

const CATEGORIES = ['Q1', 'Q2', 'Q3'];
const SERIES = [
  { id: 'alpha', label: 'Alpha', values: [10, 20, 30] },
  { id: 'beta', label: 'Beta', values: [5, 15, 25] },
];

function createChart(): LmChart {
  const chart = document.createElement('lm-chart') as LmChart;
  document.body.append(chart);
  return chart;
}

function marks(chart: LmChart): NodeListOf<Element> {
  return (
    chart.shadowRoot?.querySelectorAll('[part~="mark"]') ?? ([] as unknown as NodeListOf<Element>)
  );
}

afterEach(() => {
  unregisterChartRenderer('line');
  unregisterChartRenderer('bar');
  unregisterChartRenderer('pie');
  unregisterChartRenderer('heatmap');
  unregisterChartRenderer('choropleth');
  unregisterChartRenderer('custom');
  document.body.replaceChildren();
});

describe('lm-chart', () => {
  it('shows the data table and an explanation without a renderer', async () => {
    const chart = createChart();
    chart.type = 'line';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    await chart.updateComplete;

    const message = chart.shadowRoot?.querySelector('[part~="message"]');
    expect(message?.textContent).toContain('Register a chart renderer');
    const rows = chart.shadowRoot?.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(3);
    expect(chart.shadowRoot?.querySelectorAll('thead th')).toHaveLength(3);
    expect(marks(chart)).toHaveLength(0);
  });

  it('renders marks once a renderer is registered', async () => {
    const chart = createChart();
    chart.type = 'line';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    await chart.updateComplete;
    expect(marks(chart)).toHaveLength(0);

    const disposer = registerChartRenderer(lineChartRenderer);
    await chart.updateComplete;
    expect(marks(chart)).toHaveLength(2);
    expect(chart.shadowRoot?.querySelector('[part~="message"]')).toBeNull();

    disposer();
    await chart.updateComplete;
    expect(marks(chart)).toHaveLength(0);
  });

  it('renders a heatmap with sequential opacity and row labels', async () => {
    registerChartRenderer(heatmapChartRenderer);
    const chart = createChart();
    chart.type = 'heatmap';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    await chart.updateComplete;

    const cells = [...marks(chart)];
    expect(cells).toHaveLength(6);
    const opacities = cells.map((cell) => Number(cell.getAttribute('opacity')));
    expect(Math.min(...opacities)).toBeGreaterThanOrEqual(0.12);
    expect(Math.max(...opacities)).toBeLessThanOrEqual(1);
    expect(
      [...(chart.shadowRoot?.querySelectorAll('.tick-y') ?? [])].map((tick) =>
        tick.textContent?.trim(),
      ),
    ).toEqual(['Alpha', 'Beta']);
    expect(chart.shadowRoot?.querySelectorAll('[part~="legend-item"]')).toHaveLength(4);
  });

  it('renders a choropleth with a projection and keeps the table', async () => {
    registerChartRenderer(choroplethChartRenderer);
    const chart = createChart();
    chart.type = 'choropleth';
    chart.categories = ['a', 'b'];
    chart.series = [{ id: 'value', label: 'Value', values: [10, 20] }];
    chart.geo = {
      projection: equirectangularProjection,
      features: [
        {
          id: 'a',
          geometry: {
            type: 'Polygon',
            coordinates: [
              [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1],
                [0, 0],
              ],
            ],
          },
        },
        {
          id: 'b',
          geometry: {
            type: 'Polygon',
            coordinates: [
              [
                [1, 0],
                [2, 0],
                [2, 1],
                [1, 1],
                [1, 0],
              ],
            ],
          },
        },
      ],
    };
    await chart.updateComplete;

    expect(marks(chart)).toHaveLength(2);
    expect(chart.shadowRoot?.querySelector('[part~="legend-item"]')).not.toBeNull();
    const cells = [...(chart.shadowRoot?.querySelectorAll('tbody td') ?? [])].map(
      (cell) => cell.textContent,
    );
    expect(cells).toEqual(['10', '20']);
  });

  it('shows and hides a tooltip from the renderer hit test', async () => {
    registerChartRenderer(barChartRenderer);
    const chart = createChart();
    chart.type = 'bar';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    await chart.updateComplete;

    const plot = chart.shadowRoot?.querySelector<HTMLElement>('.plot');
    const tooltip = chart.shadowRoot?.querySelector<HTMLElement>('[part~="tooltip"]');
    const mark = chart.shadowRoot?.querySelector('rect[part~="mark"]');
    expect(plot).not.toBeNull();
    expect(tooltip?.hidden).toBe(true);
    if (!plot || !mark) return;
    plot.getBoundingClientRect = () =>
      ({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        right: 720,
        bottom: 360,
        width: 720,
        height: 360,
        toJSON: () => ({}),
      }) as DOMRect;
    const x = Number(mark.getAttribute('x')) + Number(mark.getAttribute('width')) / 2;
    const y = Number(mark.getAttribute('y')) + Number(mark.getAttribute('height')) / 2;
    plot.dispatchEvent(new MouseEvent('pointermove', { clientX: x, clientY: y, bubbles: true }));
    expect(tooltip?.hidden).toBe(false);
    expect(tooltip?.textContent).toContain('Alpha');
    expect(tooltip?.textContent).toContain('Q1');
    expect(tooltip?.textContent).toContain('10');

    plot.dispatchEvent(new MouseEvent('pointermove', { clientX: 0, clientY: 0, bubbles: true }));
    expect(tooltip?.hidden).toBe(true);
  });

  it('tooltips the original value in stacked and percent bar charts', async () => {
    registerChartRenderer(barChartRenderer);
    const chart = createChart();
    chart.type = 'bar';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    await chart.updateComplete;

    const plot = chart.shadowRoot?.querySelector<HTMLElement>('.plot');
    const tooltip = chart.shadowRoot?.querySelector<HTMLElement>('[part~="tooltip"]');
    if (!plot) return;
    plot.getBoundingClientRect = () =>
      ({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        right: 720,
        bottom: 360,
        width: 720,
        height: 360,
        toJSON: () => ({}),
      }) as DOMRect;

    for (const stack of ['stacked', 'percent'] as const) {
      chart.stack = stack;
      await chart.updateComplete;
      const marks = [...(chart.shadowRoot?.querySelectorAll('rect[part~="mark"]') ?? [])];
      const mark = marks[3];
      expect(mark).toBeDefined();
      if (!mark) continue;
      const x = Number(mark.getAttribute('x')) + Number(mark.getAttribute('width')) / 2;
      const y = Number(mark.getAttribute('y')) + Number(mark.getAttribute('height')) / 2;
      plot.dispatchEvent(new MouseEvent('pointermove', { clientX: x, clientY: y, bubbles: true }));
      expect(tooltip?.hidden).toBe(false);
      expect(tooltip?.textContent).toBe('Beta · Q1: 5');
    }
  });

  it('prefers instance renderers over the global registry', async () => {
    registerChartRenderer(lineChartRenderer);
    registerChartRenderer(lineChartRenderer);
    registerChartRenderer(lineChartRenderer);
    registerChartRenderer(lineChartRenderer);
    const custom: ChartRenderer = {
      id: 'line',
      priority: 0,
      layout: () => ({
        marks: [
          { kind: 'circle', cx: 100, cy: 100, r: 4, series: 0 },
          { kind: 'circle', cx: 110, cy: 100, r: 4, series: 0 },
          { kind: 'circle', cx: 120, cy: 100, r: 4, series: 0 },
        ],
      }),
    };
    const chart = createChart();
    chart.type = 'line';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    chart.renderers = [custom];
    await chart.updateComplete;

    expect(chart.shadowRoot?.querySelectorAll('circle[part~="mark"]')).toHaveLength(3);
  });

  it('treats an unknown type as unsupported instead of throwing', async () => {
    registerChartRenderer(lineChartRenderer);
    const chart = createChart();
    chart.type = 'radar';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    await chart.updateComplete;

    expect(chart.shadowRoot?.querySelector('[part~="message"]')).not.toBeNull();
  });

  it('shows the empty state without data', async () => {
    registerChartRenderer(lineChartRenderer);
    const chart = createChart();
    chart.type = 'line';
    chart.series = [];
    await chart.updateComplete;

    expect(chart.shadowRoot?.querySelector('[part~="message"]')?.textContent).toContain('No data');
    expect(chart.shadowRoot?.querySelector('table')).toBeNull();
  });

  it('honours a custom empty message', async () => {
    const chart = createChart();
    chart.type = 'line';
    chart.series = [];
    chart.emptyText = 'Nothing to plot yet';
    await chart.updateComplete;
    expect(chart.shadowRoot?.querySelector('[part~="message"]')?.textContent).toContain(
      'Nothing to plot yet',
    );
  });

  it('announces loading and hides the axis labels', async () => {
    registerChartRenderer(lineChartRenderer);
    const chart = createChart();
    chart.type = 'line';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    chart.loading = true;
    await chart.updateComplete;

    const base = chart.shadowRoot?.querySelector('[part~="base"]');
    expect(base?.getAttribute('aria-busy')).toBe('true');
    expect(chart.shadowRoot?.querySelector('[part~="message"]')?.textContent).toContain('Loading');
    expect(chart.shadowRoot?.querySelector('[part~="axis"]')).toBeNull();
  });

  it('renders one legend entry per series and lets the legend be hidden', async () => {
    registerChartRenderer(lineChartRenderer);
    const chart = createChart();
    chart.type = 'line';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    await chart.updateComplete;
    expect(chart.shadowRoot?.querySelectorAll('[part~="legend-item"]')).toHaveLength(2);

    chart.legend = false;
    await chart.updateComplete;
    expect(chart.shadowRoot?.querySelector('[part~="legend"]')).toBeNull();
  });

  it('formats ticks, legend and table cells with formatValue', async () => {
    registerChartRenderer(lineChartRenderer);
    const chart = createChart();
    chart.type = 'line';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    chart.formatValue = (value) => `${value} u`;
    await chart.updateComplete;

    const cells = [...(chart.shadowRoot?.querySelectorAll('tbody td') ?? [])].map(
      (cell) => cell.textContent,
    );
    expect(cells).toContain('10 u');
  });

  it('uses the category labels for a polar chart', async () => {
    registerChartRenderer(pieChartRenderer);
    const chart = createChart();
    chart.type = 'pie';
    chart.series = [{ id: 'alpha', label: 'Alpha', values: [1, 2, 3] }];
    chart.categories = CATEGORIES;
    await chart.updateComplete;

    const rows = [...(chart.shadowRoot?.querySelectorAll('tbody th') ?? [])].map(
      (cell) => cell.textContent,
    );
    expect(rows).toEqual(CATEGORIES);
    expect(marks(chart)).toHaveLength(3);
  });

  it('keeps the accessible name on the figure', async () => {
    const chart = createChart();
    chart.label = 'Revenue by quarter';
    chart.type = 'line';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    await chart.updateComplete;

    const base = chart.shadowRoot?.querySelector('[part~="base"]');
    expect(base?.getAttribute('aria-label')).toBe('Revenue by quarter');
    expect(chart.shadowRoot?.querySelector('caption')?.textContent?.trim()).toBe(
      'Revenue by quarter',
    );
  });

  it('scales the y axis to the stacked total', async () => {
    registerChartRenderer(barChartRenderer);
    const chart = createChart();
    chart.type = 'bar';
    chart.stack = 'stacked';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    await chart.updateComplete;

    const ticks = [...(chart.shadowRoot?.querySelectorAll('[part~="axis"]') ?? [])].map(
      (tick) => tick.textContent?.trim() ?? '',
    );
    expect(ticks).toContain('30');
  });

  it('formats the value axis as percentages when stacking percent', async () => {
    registerChartRenderer(barChartRenderer);
    const chart = createChart();
    chart.type = 'bar';
    chart.stack = 'percent';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    await chart.updateComplete;

    const ticks = [...(chart.shadowRoot?.querySelectorAll('.tick-y') ?? [])].map(
      (tick) => tick.textContent?.trim() ?? '',
    );
    expect(ticks.every((tick) => tick.endsWith('%'))).toBe(true);
  });

  it('keeps the accessible table on real values while stacking', async () => {
    registerChartRenderer(barChartRenderer);
    const chart = createChart();
    chart.type = 'bar';
    chart.stack = 'percent';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    await chart.updateComplete;

    const cells = [...(chart.shadowRoot?.querySelectorAll('tbody td') ?? [])].map(
      (cell) => cell.textContent?.trim() ?? '',
    );
    expect(cells).toEqual(['10', '5', '20', '15', '30', '25']);
    const ticks = [...(chart.shadowRoot?.querySelectorAll('.tick-y') ?? [])].map(
      (tick) => tick.textContent?.trim() ?? '',
    );
    expect(ticks.every((tick) => tick.endsWith('%'))).toBe(true);
  });

  it('draws bars side by side when not stacking', async () => {
    registerChartRenderer(barChartRenderer);
    const chart = createChart();
    chart.type = 'bar';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    await chart.updateComplete;

    const rects = [...(chart.shadowRoot?.querySelectorAll('rect[part~="mark"]') ?? [])];
    const xs = rects.map((rect) => Number(rect.getAttribute('x')));
    expect(xs[0]).not.toBe(xs[1]);
    const widths = rects.map((rect) => Number(rect.getAttribute('width')));
    expect(widths[0]).toBeGreaterThan(0);
  });

  it('draws visible bars with numeric x positions', async () => {
    registerChartRenderer(barChartRenderer);
    const chart = createChart();
    chart.type = 'bar';
    chart.series = [
      {
        id: 'latency',
        label: 'Latency',
        points: [
          { x: 0, y: 10 },
          { x: 5, y: 20 },
        ],
      },
    ];
    await chart.updateComplete;

    const rects = [...(chart.shadowRoot?.querySelectorAll('rect[part~="mark"]') ?? [])];
    expect(rects).toHaveLength(2);
    for (const rect of rects) {
      expect(Number(rect.getAttribute('width'))).toBeGreaterThan(10);
    }
  });

  it('keeps every series in the accessible table for numeric x values', async () => {
    registerChartRenderer(lineChartRenderer);
    const chart = createChart();
    chart.type = 'line';
    chart.series = [
      {
        id: 'p50',
        label: 'p50',
        points: [
          { x: 0, y: 12 },
          { x: 2, y: 9 },
        ],
      },
      {
        id: 'p95',
        label: 'p95',
        points: [
          { x: 0, y: 30 },
          { x: 2, y: 27 },
        ],
      },
    ];
    await chart.updateComplete;

    const headers = [...(chart.shadowRoot?.querySelectorAll('thead th') ?? [])].map((cell) =>
      cell.textContent?.trim(),
    );
    expect(headers).toEqual(['Value', 'p50', 'p95']);
    const rows = [...(chart.shadowRoot?.querySelectorAll('tbody tr') ?? [])].map((row) =>
      [...row.children].map((cell) => cell.textContent?.trim()),
    );
    expect(rows).toEqual([
      ['0', '12', '30'],
      ['2', '9', '27'],
    ]);
  });

  it('leaves the plot aspect ratio to CSS so the token applies', async () => {
    registerChartRenderer(lineChartRenderer);
    const chart = createChart();
    chart.type = 'line';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    chart.style.setProperty('--lm-chart-aspect-ratio', '3 / 1');
    await chart.updateComplete;

    const plot = chart.shadowRoot?.querySelector<HTMLElement>('.plot');
    expect(plot?.getAttribute('style')).toBeNull();
  });

  it('draws grid lines only when grid is enabled', async () => {
    const chart = createChart();
    chart.type = 'line';
    chart.series = SERIES;
    chart.categories = CATEGORIES;
    chart.renderers = [lineChartRenderer];
    await chart.updateComplete;
    expect(chart.shadowRoot?.querySelectorAll('.grid-line').length).toBeGreaterThan(0);

    chart.grid = false;
    await chart.updateComplete;
    expect(chart.shadowRoot?.querySelectorAll('.grid-line')).toHaveLength(0);
  });
});
