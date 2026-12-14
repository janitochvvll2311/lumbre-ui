import { html, nothing, svg, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, getLocale, msg } from '@lumbre-ui/core/i18n';
import {
  collectValues,
  isEmptySpec,
  isCategorical,
  positionCount,
  seriesId,
  seriesPoints,
  type ChartSeries,
  type ChartSpec,
} from './chart-model.js';
import { getChartScaleFactory, niceDomain, subscribeChartScales } from './chart-scale.js';
import {
  resolveChartRenderer,
  subscribeChartRenderers,
  type ChartGeometry,
  type ChartLegendItem,
  type ChartMark,
  type ChartRenderer,
  type ChartRenderContext,
} from './chart-renderer.js';
import { chartStyles } from './chart.styles.js';

/** Nominal drawing frame; the SVG scales it without touching the layout math. */
const FRAME_WIDTH = 720;
const FRAME_HEIGHT = 360;
const XY_PADDING = { top: 16, right: 20, bottom: 44, left: 56 };
const POLAR_PADDING = { top: 12, right: 12, bottom: 12, left: 12 };
const PALETTE_SIZE = 6;
const TAU = Math.PI * 2;

type ChartAxes = NonNullable<ChartRenderer['axes']>;

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function arcPath(mark: Extract<ChartMark, { kind: 'arc' }>): string {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle } = mark;
  const point = (radius: number, angle: number): string =>
    `${round(cx + radius * Math.cos(angle))} ${round(cy + radius * Math.sin(angle))}`;
  const sweep = endAngle - startAngle;
  if (sweep >= TAU - 0.0001) {
    const middle = startAngle + Math.PI;
    const outerRing = `M${point(outerRadius, startAngle)} A${outerRadius} ${outerRadius} 0 1 1 ${point(outerRadius, middle)} A${outerRadius} ${outerRadius} 0 1 1 ${point(outerRadius, startAngle)} Z`;
    if (innerRadius <= 0) return `M${round(cx)} ${round(cy)} ${outerRing}`;
    const innerRing = `M${point(innerRadius, startAngle)} A${innerRadius} ${innerRadius} 0 1 0 ${point(innerRadius, middle)} A${innerRadius} ${innerRadius} 0 1 0 ${point(innerRadius, startAngle)} Z`;
    return `${outerRing} ${innerRing}`;
  }
  const large = sweep > Math.PI ? 1 : 0;
  if (innerRadius <= 0) {
    return `M${round(cx)} ${round(cy)} L${point(outerRadius, startAngle)} A${outerRadius} ${outerRadius} 0 ${large} 1 ${point(outerRadius, endAngle)} Z`;
  }
  return `M${point(outerRadius, startAngle)} A${outerRadius} ${outerRadius} 0 ${large} 1 ${point(outerRadius, endAngle)} L${point(innerRadius, endAngle)} A${innerRadius} ${innerRadius} 0 ${large} 0 ${point(innerRadius, startAngle)} Z`;
}

/**
 * A chart that renders its marks through registered renderers.
 *
 * The element owns the frame, the axes, the legend and the accessible data
 * table. Chart types are opt-in: import a renderer module and register it with
 * `registerChartRenderer`. Without a registered renderer the chart still
 * exposes its data table and an explanation instead of an empty surface.
 *
 * @summary Accessible chart with pluggable renderers.
 *
 * @customElement lm-chart
 *
 * @part base - The figure.
 * @part plot - The drawing surface.
 * @part axis - One axis tick label.
 * @part axis-title - An axis title.
 * @part legend - The legend list.
 * @part legend-item - One legend entry.
 * @part mark - One data mark.
 * @part table - The visually hidden data table.
 * @part message - Empty, loading or unsupported message.
 */
export class LmChart extends LumbreElement {
  static styles = chartStyles;

  static properties = {
    type: { type: String },
    series: { attribute: false },
    categories: { attribute: false },
    label: { type: String },
    xLabel: { attribute: 'x-label', type: String },
    yLabel: { attribute: 'y-label', type: String },
    xMin: { attribute: 'x-min', type: Number },
    xMax: { attribute: 'x-max', type: Number },
    yMin: { attribute: 'y-min', type: Number },
    yMax: { attribute: 'y-max', type: Number },
    legend: { type: Boolean, reflect: true },
    grid: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    emptyText: { attribute: 'empty-text', type: String },
    formatValue: { attribute: false },
    renderers: { attribute: false },
  };

  /** Renderer id, for example `line`, `bar`, `area`, `pie` or `donut`. */
  declare type: string;
  /** Series to plot. */
  declare series: readonly ChartSeries[];
  /** Labels of the categorical x axis. */
  declare categories: readonly string[];
  /** Accessible name of the chart. */
  declare label: string;
  /** Title of the x axis. */
  declare xLabel: string;
  /** Title of the y axis. */
  declare yLabel: string;
  /** Lower bound of the x domain. */
  declare xMin?: number;
  /** Upper bound of the x domain. */
  declare xMax?: number;
  /** Lower bound of the y domain. */
  declare yMin?: number;
  /** Upper bound of the y domain. */
  declare yMax?: number;
  /** Shows the legend. */
  declare legend: boolean;
  /** Shows horizontal grid lines. */
  declare grid: boolean;
  /** Shows a loading state over the plot. */
  declare loading: boolean;
  /** Overrides the empty message. */
  declare emptyText: string;
  /** Formats axis ticks, legend values and table cells. */
  declare formatValue?: (value: number) => string;
  /** Instance renderers; they take precedence over the global registry. */
  declare renderers: readonly ChartRenderer[];

  private formatters = new Map<string, Intl.NumberFormat>();
  private disposers: Array<() => void> = [];

  constructor() {
    super();
    this.type = '';
    this.series = [];
    this.categories = [];
    this.label = '';
    this.xLabel = '';
    this.yLabel = '';
    this.legend = true;
    this.grid = true;
    this.loading = false;
    this.emptyText = '';
    this.renderers = [];
    enableLocaleUpdates(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposers.push(
      subscribeChartRenderers(() => this.requestUpdate()),
      subscribeChartScales(() => this.requestUpdate()),
    );
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const dispose of this.disposers) dispose();
    this.disposers = [];
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (changed.has('yMin') || changed.has('yMax')) {
      // Keep the domains coherent when only one bound is provided.
      if (typeof this.yMin === 'number' && typeof this.yMax === 'number' && this.yMin > this.yMax) {
        [this.yMin, this.yMax] = [this.yMax, this.yMin];
      }
    }
  }

  private get spec(): ChartSpec {
    return {
      type: this.type,
      series: this.series,
      categories: this.categories,
      xMin: this.xMin,
      xMax: this.xMax,
      yMin: this.yMin,
      yMax: this.yMax,
    };
  }

  private format(value: number): string {
    if (this.formatValue) return this.formatValue(value);
    const locale = getLocale();
    let formatter = this.formatters.get(locale);
    if (!formatter) {
      formatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
      this.formatters.set(locale, formatter);
    }
    return formatter.format(value);
  }

  private colors(count: number): string[] {
    return Array.from({ length: count }, (_, index) => {
      const series = this.series[index];
      return series?.color ?? `var(--lm-color-chart-${(index % PALETTE_SIZE) + 1})`;
    });
  }

  private frame(axes: ChartAxes) {
    const padding = axes === 'polar' ? POLAR_PADDING : XY_PADDING;
    return {
      width: FRAME_WIDTH,
      height: FRAME_HEIGHT,
      plot: {
        x: padding.left,
        y: padding.top,
        width: FRAME_WIDTH - padding.left - padding.right,
        height: FRAME_HEIGHT - padding.top - padding.bottom,
      },
    };
  }

  private scales(axes: ChartAxes, plot: { x: number; y: number; width: number; height: number }) {
    if (axes !== 'xy') return {};
    const spec = this.spec;
    const categorical = isCategorical(spec);
    const band = getChartScaleFactory('band');
    const linear = getChartScaleFactory('linear');
    if (!band || !linear) return {};

    const values = collectValues(spec);
    const rawMin = typeof this.yMin === 'number' ? this.yMin : Math.min(0, ...values);
    const rawMax = typeof this.yMax === 'number' ? this.yMax : Math.max(0, ...values);
    const [domainMin, domainMax] = niceDomain(rawMin, rawMax);
    const y = linear({
      domain: [domainMin, domainMax],
      range: [plot.y + plot.height, plot.y],
    });

    if (categorical) {
      const x = band({ count: spec.categories?.length ?? 0, range: [plot.x, plot.x + plot.width] });
      return { x, y };
    }

    const xs: number[] = [];
    for (const series of spec.series)
      for (const point of seriesPoints(series, spec)) xs.push(point.x);
    const xStart = typeof this.xMin === 'number' ? this.xMin : Math.min(0, ...xs);
    const xEnd = typeof this.xMax === 'number' ? this.xMax : Math.max(1, ...xs);
    const [xMin, xMax] = niceDomain(xStart, xEnd, Math.max(2, positionCount(spec)));
    const x = linear({ domain: [xMin, xMax], range: [plot.x, plot.x + plot.width] });
    return { x, y };
  }

  private context(axes: ChartAxes): ChartRenderContext {
    const frame = this.frame(axes);
    return {
      spec: this.spec,
      frame,
      scales: this.scales(axes, frame.plot),
      colors: this.colors(this.series.length),
      formatValue: (value) => this.format(value),
    };
  }

  private legendItems(context: ChartRenderContext): readonly ChartLegendItem[] {
    const renderer = resolveChartRenderer(this.type, this.spec, this.renderers);
    if (renderer?.legend) return renderer.legend(context);
    return this.series.map((series, index) => ({
      id: seriesId(series, index),
      label: series.label,
      color: context.colors[index],
      pattern: series.pattern,
    }));
  }

  private patternId(index: number): string {
    return `lm-chart-pattern-${index}`;
  }

  private fill(series: ChartSeries, index: number): string {
    const pattern = series.pattern ?? 'solid';
    if (pattern === 'solid')
      return this.series[index]?.color ?? `var(--lm-color-chart-${(index % PALETTE_SIZE) + 1})`;
    return `url(#${this.patternId(index)})`;
  }

  private stroke(series: ChartSeries, index: number): string {
    return series.color ?? `var(--lm-color-chart-${(index % PALETTE_SIZE) + 1})`;
  }

  private renderPatterns(): unknown {
    const patterns = this.series
      .map((series, index) => ({ series, index, pattern: series.pattern ?? 'solid' }))
      .filter((entry) => entry.pattern !== 'solid');
    if (patterns.length === 0) return nothing;
    return svg`<defs>
      ${patterns.map(({ index, pattern }) => {
        const color =
          this.series[index]?.color ?? `var(--lm-color-chart-${(index % PALETTE_SIZE) + 1})`;
        return svg`<pattern
          id=${this.patternId(index)}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          style=${`color: ${color}`}
        >
          ${
            pattern === 'dots'
              ? svg`<circle cx="2" cy="2" r="1.4" fill="currentColor" />`
              : svg`<path d="M0 8 L8 0" stroke="currentColor" stroke-width="1.5" />`
          }
        </pattern>`;
      })}
    </defs>`;
  }

  private renderMark(mark: ChartMark): unknown {
    const series = this.series[mark.series] ?? this.series[0];
    if (!series) return nothing;
    const pattern = series.pattern ?? 'solid';
    if (mark.kind === 'arc') {
      return svg`<path part="mark" class="mark" d=${arcPath(mark)} fill=${this.fill(series, mark.series)}></path>`;
    }
    if (mark.kind === 'rect') {
      return svg`<rect part="mark" class="mark" x=${mark.x} y=${mark.y} width=${mark.width} height=${mark.height} fill=${this.fill(series, mark.series)}></rect>`;
    }
    if (mark.kind === 'circle') {
      return svg`<circle part="mark" class="mark" cx=${mark.cx} cy=${mark.cy} r=${mark.r} fill=${this.fill(series, mark.series)}></circle>`;
    }
    if (mark.closed) {
      return svg`<path part="mark" class="mark" d=${mark.d} fill=${this.fill(series, mark.series)}></path>`;
    }
    const dash = pattern === 'dots' ? '1 5' : pattern === 'lines' ? '6 4' : undefined;
    return svg`<path
      part="mark"
      class="mark"
      d=${mark.d}
      fill="none"
      stroke=${this.stroke(series, mark.series)}
      stroke-dasharray=${dash ?? nothing}
      stroke-linecap=${pattern === 'dots' ? 'round' : nothing}
    ></path>`;
  }

  private renderAxes(context: ChartRenderContext): unknown {
    const { x, y } = context.scales;
    if (!x || !y) return nothing;
    const ticks = y.ticks(5);
    const lines = this.grid
      ? ticks.map(
          (tick) =>
            svg`<line class="grid-line" x1=${FRAME_WIDTH - XY_PADDING.right} y1=${round(y.map(tick))} x2=${XY_PADDING.left} y2=${round(y.map(tick))}></line>`,
        )
      : nothing;
    return svg`<g class="grid" aria-hidden="true">${lines}</g>`;
  }

  private renderAxisLabels(context: ChartRenderContext): unknown {
    const { x, y } = context.scales;
    if (!x || !y) return nothing;
    const categorical = isCategorical(context.spec);
    const xTicks = categorical ? (context.spec.categories ?? []) : x.ticks(6);
    const yTicks = y.ticks(5);
    return html`
      ${yTicks.map(
        (tick) =>
          html`<span
            part="axis"
            class="tick tick-y"
            style=${`top: ${(y.map(tick) / FRAME_HEIGHT) * 100}%`}
            >${this.format(tick)}</span
          >`,
      )}
      ${xTicks.map((tick, index) => {
        const label = categorical ? String(tick) : this.format(tick as number);
        const position = categorical
          ? (x.map(index) ?? 0) + (x.bandwidth ?? 0) / 2
          : x.map(tick as number);
        return html`<span
          part="axis"
          class="tick tick-x"
          style=${`left: ${(position / FRAME_WIDTH) * 100}%`}
          >${label}</span
        >`;
      })}
      ${this.yLabel ? html`<span part="axis-title" class="axis-title axis-title-y">${this.yLabel}</span>` : nothing}
      ${this.xLabel ? html`<span part="axis-title" class="axis-title axis-title-x">${this.xLabel}</span>` : nothing}
    `;
  }

  private renderLegend(context: ChartRenderContext): unknown {
    if (!this.legend) return nothing;
    const items = this.legendItems(context);
    if (items.length === 0) return nothing;
    return html`<ul
      part="legend"
      class="legend"
      aria-label=${msg('Legend', { id: 'chart.legend' })}
    >
      ${items.map(
        (item, index) =>
          html`<li part="legend-item" class="legend-item">
            <span
              class="legend-swatch"
              style=${`--lm-chart-swatch-color: ${item.color ?? `var(--lm-color-chart-${(index % PALETTE_SIZE) + 1})`}`}
              data-pattern=${item.pattern ?? 'solid'}
              aria-hidden="true"
            ></span>
            <span class="legend-label">${item.label}</span>
          </li>`,
      )}
    </ul>`;
  }

  private renderTable(context: ChartRenderContext, axes: ChartAxes): unknown {
    const { spec } = context;
    const categorical = isCategorical(spec);
    if (spec.series.length === 0) return nothing;
    const caption = this.label || msg('Chart data', { id: 'chart.data' });
    if (categorical || axes === 'polar') {
      const categories = spec.categories ?? [];
      const series = axes === 'polar' ? spec.series.slice(0, 1) : spec.series;
      return html`<table part="table" class="table">
        <caption>
          ${caption}
        </caption>
        <thead>
          <tr>
            <th scope="col">${msg('Category', { id: 'chart.category' })}</th>
            ${series.map((entry) => html`<th scope="col">${entry.label}</th>`)}
          </tr>
        </thead>
        <tbody>
          ${categories.map(
            (category, index) =>
              html`<tr>
                <th scope="row">${category}</th>
                ${series.map((entry) => {
                  const value = seriesPoints(entry, spec).find((point) => point.x === index)?.y;
                  return html`<td>${typeof value === 'number' ? this.format(value) : ''}</td>`;
                })}
              </tr>`,
          )}
        </tbody>
      </table>`;
    }
    const first = spec.series[0];
    if (!first) return nothing;
    const points = seriesPoints(first, spec);
    return html`<table part="table" class="table">
      <caption>
        ${caption}
      </caption>
      <thead>
        <tr>
          <th scope="col">${this.xLabel || msg('Value', { id: 'chart.x' })}</th>
          <th scope="col">${first.label}</th>
        </tr>
      </thead>
      <tbody>
        ${points.map(
          (point) =>
            html`<tr>
              <th scope="row">${this.format(point.x)}</th>
              <td>${this.format(point.y)}</td>
            </tr>`,
        )}
      </tbody>
    </table>`;
  }

  private renderMessage(text: string): unknown {
    return html`<p part="message" class="message">${text}</p>`;
  }

  protected render() {
    const spec = this.spec;
    const renderer = resolveChartRenderer(spec.type, spec, this.renderers);
    const axes = renderer?.axes ?? 'none';
    const context = this.context(axes);
    const isEmpty = isEmptySpec(spec);
    const geometry: ChartGeometry = renderer && !isEmpty ? renderer.layout(context) : { marks: [] };
    const interactive = Boolean(renderer) && !isEmpty && !this.loading;

    return html`<figure
      part="base"
      class="base"
      aria-busy=${this.loading ? 'true' : nothing}
      aria-label=${this.label || nothing}
    >
      <div
        part="plot"
        class="plot"
        data-axes=${axes}
        aria-hidden="true"
        style=${`aspect-ratio: ${FRAME_WIDTH} / ${FRAME_HEIGHT}`}
      >
        ${
          renderer
            ? svg`<svg class="surface" viewBox=${`0 0 ${FRAME_WIDTH} ${FRAME_HEIGHT}`} preserveAspectRatio="xMidYMid meet" focusable="false">
              ${this.renderPatterns()}
              ${this.renderAxes(context)}
              ${geometry.marks.map((mark) => this.renderMark(mark))}
            </svg>`
            : nothing
        }
        ${interactive ? this.renderAxisLabels(context) : nothing}
      </div>
      ${
        this.loading
          ? this.renderMessage(msg('Loading chart data', { id: 'chart.loading' }))
          : isEmpty
            ? this.renderMessage(this.emptyText || msg('No data', { id: 'chart.empty' }))
            : renderer
              ? nothing
              : this.renderMessage(
                  msg('Register a chart renderer to draw this chart.', { id: 'chart.unsupported' }),
                )
      }
      ${!isEmpty && this.legend ? this.renderLegend(context) : nothing}
      ${isEmpty ? nothing : this.renderTable(context, axes)}
    </figure>`;
  }
}

defineElement('lm-chart', LmChart);

declare global {
  interface HTMLElementTagNameMap {
    'lm-chart': LmChart;
  }
}
