import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './chart.js';
import { registerChartRenderer, unregisterChartRenderer } from './chart-renderer.js';
import type { LmChart } from './chart.js';
import { areaChartRenderer, barChartRenderer, lineChartRenderer } from './renderers/xy/index.js';
import { donutChartRenderer, pieChartRenderer } from './renderers/polar/index.js';

const SERIES = [
  { id: 'alpha', label: 'Alpha', values: [12, 18, 9, 24] },
  { id: 'beta', label: 'Beta', values: [7, 14, 21, 11] },
];
const CATEGORIES = ['Q1', 'Q2', 'Q3', 'Q4'];

function createChart(type: string): LmChart {
  const main = document.createElement('main');
  main.style.inlineSize = '100%';
  main.style.maxInlineSize = '640px';
  const chart = document.createElement('lm-chart') as LmChart;
  chart.type = type;
  chart.label = 'Revenue by quarter';
  chart.categories = CATEGORIES;
  chart.series = SERIES;
  main.append(chart);
  document.body.append(main);
  return chart;
}

afterEach(() => {
  for (const id of ['line', 'bar', 'area', 'pie', 'donut']) unregisterChartRenderer(id);
  resetViewport();
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-chart in the browser', () => {
  it.each(['line', 'bar', 'area', 'pie', 'donut'])(
    'has no axe violations for %s in light and dark themes',
    async (type) => {
      for (const renderer of [
        lineChartRenderer,
        barChartRenderer,
        areaChartRenderer,
        pieChartRenderer,
        donutChartRenderer,
      ]) {
        registerChartRenderer(renderer);
      }
      const chart = createChart(type);
      await chart.updateComplete;
      await chart.updateComplete;

      for (const theme of ['light', 'dark'] as const) {
        document.documentElement.dataset.lmTheme = theme;
        await chart.updateComplete;
        await expectAxeClean();
      }
    },
  );

  it('does not overflow a narrow container or a mobile viewport', async () => {
    registerChartRenderer(lineChartRenderer);
    setViewport('mobile');
    const chart = createChart('line');
    const main = chart.parentElement;
    if (main) main.style.maxInlineSize = '320px';
    await chart.updateComplete;
    await chart.updateComplete;

    const root = document.documentElement;
    expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
    const plot = chart.shadowRoot?.querySelector<HTMLElement>('[part~="plot"]');
    expect(plot?.getBoundingClientRect().width ?? 0).toBeLessThanOrEqual(320);
  });

  it('renders marks, axes and the legend for a line chart', async () => {
    registerChartRenderer(lineChartRenderer);
    const chart = createChart('line');
    await chart.updateComplete;
    await chart.updateComplete;

    expect(chart.shadowRoot?.querySelectorAll('[part~="mark"]')).toHaveLength(2);
    expect(chart.shadowRoot?.querySelectorAll('[part~="axis"]').length).toBeGreaterThan(0);
    expect(chart.shadowRoot?.querySelectorAll('[part~="legend-item"]')).toHaveLength(2);
  });

  it('supports RTL without overflowing', async () => {
    document.documentElement.dir = 'rtl';
    registerChartRenderer(barChartRenderer);
    const chart = createChart('bar');
    await chart.updateComplete;
    await chart.updateComplete;

    const root = document.documentElement;
    expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
    await expectAxeClean();
  });

  it('keeps the fallback readable and axe clean without a renderer', async () => {
    const chart = createChart('line');
    await chart.updateComplete;
    await chart.updateComplete;

    expect(chart.shadowRoot?.querySelectorAll('[part~="mark"]')).toHaveLength(0);
    expect(chart.shadowRoot?.querySelector('[part~="message"]')).not.toBeNull();
    await expectAxeClean();
  });
});
