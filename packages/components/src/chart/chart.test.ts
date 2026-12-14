import { afterEach, describe, expect, it } from 'vitest';
import {
  registerChartRenderer,
  unregisterChartRenderer,
  type ChartRenderer,
} from './chart-renderer.js';
import { LmChart } from './chart.js';
import { lineChartRenderer } from './renderers/xy/index.js';
import { pieChartRenderer } from './renderers/polar/index.js';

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

  it('prefers instance renderers over the global registry', async () => {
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
