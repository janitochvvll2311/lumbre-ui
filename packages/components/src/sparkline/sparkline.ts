import { html, nothing, svg } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { isEmptySpec, seriesPoints, type ChartSpec } from '../chart/chart-model.js';
import { bandScaleFactory, linearScaleFactory } from '../chart/chart-scale.js';
import { sparklineStyles } from './sparkline.styles.js';

/** Compact trend shape. */
export type SparklineType = 'line' | 'area' | 'bar';

const WIDTH = 100;
const HEIGHT = 32;
const PADDING = 2;

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function normalizeType(value: string): SparklineType {
  return value === 'area' || value === 'bar' ? value : 'line';
}

function buildSpec(values: readonly number[]): ChartSpec {
  return { type: 'sparkline', series: [{ label: '', values }] };
}

/**
 * A compact inline trend with no axes, grid, legend, tooltip or data table.
 *
 * The series feeds the shared chart model and scales. Provide `label` or
 * `value-label` so assistive technology gets the trend's meaning instead of
 * reading the marks. For interactive charts use `lm-chart`.
 *
 * @summary Inline trend sparkline.
 *
 * @customElement lm-sparkline
 *
 * @part base - The SVG drawing surface.
 * @part mark - A line, area or bar mark.
 * @part message - Empty or error message.
 *
 * @cssprop --lm-sparkline-width - Inline size of the sparkline.
 * @cssprop --lm-sparkline-height - Block size of the sparkline.
 * @cssprop --lm-sparkline-color - Stroke and bar color.
 * @cssprop --lm-sparkline-fill - Area fill color.
 * @cssprop --lm-sparkline-stroke - Stroke width.
 */
export class LmSparkline extends LumbreElement {
  static styles = sparklineStyles;

  static properties = {
    type: { type: String, reflect: true },
    values: { attribute: false },
    label: { type: String },
    valueLabel: { attribute: 'value-label', type: String },
    min: { type: Number },
    max: { type: Number },
    error: { type: Boolean, reflect: true },
    emptyText: { attribute: 'empty-text', type: String },
    errorText: { attribute: 'error-text', type: String },
  };

  /** Trend shape: `line`, `area` or `bar`. */
  declare type: SparklineType;
  /** Values from oldest to newest. */
  declare values: readonly number[];
  /** Accessible name of the metric or series. */
  declare label: string;
  /** Optional accessible current value or summary; overrides `label`. */
  declare valueLabel: string;
  /** Lower bound of the value domain. */
  declare min?: number;
  /** Upper bound of the value domain. */
  declare max?: number;
  /** Shows the error message instead of the trend. */
  declare error: boolean;
  /** Overrides the empty message. */
  declare emptyText: string;
  /** Overrides the error message. */
  declare errorText: string;

  constructor() {
    super();
    this.type = 'line';
    this.values = [];
    this.label = '';
    this.valueLabel = '';
    this.error = false;
    this.emptyText = '';
    this.errorText = '';
    enableLocaleUpdates(this);
  }

  private accessibleName(): string {
    return this.valueLabel || this.label || msg('Sparkline', { id: 'sparkline.label' });
  }

  private domain(values: number[]): [number, number] {
    const type = normalizeType(this.type);
    let low = Math.min(...values);
    let high = Math.max(...values);
    if (type === 'bar' || type === 'area') {
      low = Math.min(0, low);
      high = Math.max(0, high);
    }
    if (typeof this.min === 'number' && Number.isFinite(this.min)) low = this.min;
    if (typeof this.max === 'number' && Number.isFinite(this.max)) high = this.max;
    if (low > high) [low, high] = [high, low];
    if (low === high) {
      const padding = Math.abs(low) > 1 ? Math.abs(low) * 0.1 : 1;
      low -= padding;
      high += padding;
    }
    return [low, high];
  }

  private renderMarks(spec: ChartSpec) {
    const points = seriesPoints(spec.series[0] ?? { label: '' }, spec);
    const values = points.map((point) => point.y);
    if (isEmptySpec(spec) || values.length === 0) return nothing;
    const [domainMin, domainMax] = this.domain(values);
    const y = linearScaleFactory({
      domain: [domainMin, domainMax],
      range: [HEIGHT - PADDING, PADDING],
    });
    const baseline = y.map(Math.min(domainMax, Math.max(domainMin, 0)));
    const count = points.length;
    const type = normalizeType(this.type);

    if (type === 'bar') {
      const x = bandScaleFactory({
        count,
        range: [PADDING, WIDTH - PADDING],
        padding: 0.2,
      });
      return svg`${points.map((point, index) => {
        const valueY = y.map(point.y);
        const top = Math.min(valueY, baseline);
        const height = Math.abs(valueY - baseline);
        return svg`<rect
          part="mark"
          class="bar"
          x=${round(x.map(index))}
          y=${round(top)}
          width=${round(x.bandwidth ?? 1)}
          height=${round(height)}
        ></rect>`;
      })}`;
    }

    const x = linearScaleFactory({
      domain: [0, Math.max(1, count - 1)],
      range: [PADDING, WIDTH - PADDING],
    });
    const coords = points.map((point, index) => ({
      x: count === 1 ? WIDTH / 2 : x.map(index),
      y: y.map(point.y),
    }));
    const line = coords
      .map((point, index) => `${index === 0 ? 'M' : 'L'}${round(point.x)} ${round(point.y)}`)
      .join(' ');
    if (count === 1) {
      return svg`<circle part="mark" class="dot" cx=${round(coords[0]!.x)} cy=${round(
        coords[0]!.y,
      )} r="2.5"></circle>`;
    }
    const path =
      this.type === 'area'
        ? `${line} L${round(coords[count - 1]!.x)} ${round(baseline)} L${round(coords[0]!.x)} ${round(baseline)} Z`
        : line;
    return svg`<path part="mark" class=${this.type === 'area' ? 'area' : 'line'} d=${path}></path>`;
  }

  protected render() {
    if (this.error) {
      return html`<p part="message" class="message" role="alert">
        ${this.errorText || msg('Unable to render', { id: 'sparkline.error' })}
      </p>`;
    }
    const spec = buildSpec(this.values);
    if (isEmptySpec(spec)) {
      return html`<p part="message" class="message">
        ${this.emptyText || msg('No data', { id: 'sparkline.empty' })}
      </p>`;
    }
    return html`<svg
      part="base"
      class="base"
      role="img"
      aria-label=${this.accessibleName()}
      viewBox="0 0 ${WIDTH} ${HEIGHT}"
      preserveAspectRatio="none"
      focusable="false"
    >
      ${this.renderMarks(spec)}
    </svg>`;
  }
}

defineElement('lm-sparkline', LmSparkline);

declare global {
  interface HTMLElementTagNameMap {
    'lm-sparkline': LmSparkline;
  }
}
