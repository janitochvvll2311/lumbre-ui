# Chart

Status: **experimental**.

`<lm-chart>` is an accessible chart surface. It owns the frame, the scales, the
axes, the grid, the legend, the tooltip and a visually hidden data table that is
the source of truth for assistive technology. Chart types are **opt-in
renderers**: the element ships with none, and importing a renderer never
registers it.

The data is a JavaScript property, not an attribute, so series keep their types
and no value is escaped into HTML.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/chart';
```

Then register the renderers the page uses:

```ts
import { registerChartRenderer } from '@lumbre-ui/components/chart';
import { barChartRenderer, lineChartRenderer } from '@lumbre-ui/components/chart/renderers/xy';

registerChartRenderer(lineChartRenderer);
registerChartRenderer(barChartRenderer);
```

Without a registered renderer the chart still renders its data table and a short
message; it never shows a blank surface.

## Catalog

| Subpath                                       | Renderers                                           | Budget  |
| --------------------------------------------- | --------------------------------------------------- | ------- |
| `@lumbre-ui/components/chart`                 | Element, contract, registry, linear and band scales | 5.4 kB  |
| `@lumbre-ui/components/chart/renderers/xy`    | `line`, `bar`, `area`                               | 1.15 kB |
| `@lumbre-ui/components/chart/renderers/polar` | `pie`, `donut`                                      | 975 B   |
| `@lumbre-ui/components/chart/renderers/all`   | Every built-in renderer                             | 1.75 kB |

The site registers the whole catalog in `apps/site/src/playground/playground-app.ts`.
That is application code: the library modules only export objects.

## Examples

Categorical line chart:

```html
<lm-chart type="line" label="Revenue by quarter" x-label="Quarter" y-label="Revenue"> </lm-chart>
```

```ts
const chart = document.querySelector('lm-chart');
chart.categories = ['Q1', 'Q2', 'Q3', 'Q4'];
chart.series = [
  { id: 'alpha', label: 'Alpha', values: [12, 18, 9, 24] },
  { id: 'beta', label: 'Beta', values: [7, 14, 21, 11], pattern: 'lines' },
];
```

Bars with grouped series:

```html
<lm-chart type="bar" label="Tickets by team"></lm-chart>
```

Numeric x axis with explicit points:

```html
<lm-chart type="line" label="Latency" x-label="Seconds" y-label="Requests"></lm-chart>
```

```ts
chart.series = [
  {
    id: 'p50',
    label: 'p50',
    points: [
      { x: 0, y: 12 },
      { x: 2, y: 9 },
      { x: 5, y: 7 },
    ],
  },
];
```

Donut with a legend that carries percentages:

```ts
import { donutChartRenderer } from '@lumbre-ui/components/chart/renderers/polar';

registerChartRenderer(donutChartRenderer);
```

```html
<lm-chart type="donut" label="Traffic by source"></lm-chart>
```

Loading and empty states:

```html
<lm-chart type="bar" loading label="Loading revenue"></lm-chart>
<lm-chart type="bar" empty-text="No revenue yet" label="Revenue"></lm-chart>
```

## API

| Attribute    | Property      | Type                        | Default             | Description                                    |
| ------------ | ------------- | --------------------------- | ------------------- | ---------------------------------------------- |
| `type`       | `type`        | `string`                    | `''`                | Renderer id                                    |
| —            | `series`      | `readonly ChartSeries[]`    | `[]`                | Series to plot                                 |
| —            | `categories`  | `readonly string[]`         | `[]`                | Labels of the categorical x axis               |
| `label`      | `label`       | `string`                    | `''`                | Accessible name and table caption              |
| `x-label`    | `xLabel`      | `string`                    | `''`                | X axis title                                   |
| `y-label`    | `yLabel`      | `string`                    | `''`                | Y axis title                                   |
| `x-min`      | `xMin`        | `number`                    | —                   | Lower x bound                                  |
| `x-max`      | `xMax`        | `number`                    | —                   | Upper x bound                                  |
| `y-min`      | `yMin`        | `number`                    | —                   | Lower y bound                                  |
| `y-max`      | `yMax`        | `number`                    | —                   | Upper y bound                                  |
| `legend`     | `legend`      | `boolean`                   | `true`              | Shows the legend                               |
| `grid`       | `grid`        | `boolean`                   | `true`              | Shows horizontal grid lines                    |
| `loading`    | `loading`     | `boolean`                   | `false`             | Shows the loading state                        |
| `empty-text` | `emptyText`   | `string`                    | `''`                | Overrides the empty message                    |
| —            | `formatValue` | `(value: number) => string` | `Intl.NumberFormat` | Formats ticks, legend and table cells          |
| —            | `renderers`   | `readonly ChartRenderer[]`  | `[]`                | Instance renderers, before the global registry |

### `ChartSeries`

```ts
interface ChartSeries {
  id?: string;
  label: string;
  values?: readonly number[];
  points?: readonly { x: number; y: number }[];
  color?: string;
  pattern?: 'solid' | 'lines' | 'dots';
}
```

`pattern` exists because color must never be the only signal that separates two
series.

## CSS

| Part          | Description                           |
| ------------- | ------------------------------------- |
| `base`        | The figure                            |
| `plot`        | The drawing surface                   |
| `axis`        | One axis tick label                   |
| `axis-title`  | An axis title                         |
| `legend`      | The legend list                       |
| `legend-item` | One legend entry                      |
| `mark`        | One data mark                         |
| `table`       | The visually hidden data table        |
| `message`     | Empty, loading or unsupported message |

Component tokens: `--lm-chart-aspect-ratio`, `--lm-chart-height`,
`--lm-chart-gap`, `--lm-chart-fg`, `--lm-chart-font`, `--lm-chart-grid`,
`--lm-chart-axis`, `--lm-chart-surface`, `--lm-chart-swatch-color` and
`--lm-chart-series-1` … `--lm-chart-series-6` via the `color.chart.*` tokens.

## Accessibility

- The figure carries the accessible name and the visually hidden table carries
  the same caption.
- The table lists every category and series value; the SVG is `aria-hidden`.
- Axis labels are HTML, so they scale with user font settings and survive
  `forced-colors`.
- Marks use `vector-effect="non-scaling-stroke"` and a 2:1 frame, so geometry
  stays identical between the server render and the client render.
- Series can be separated with patterns, not only color.
- `apps/site` runs axe over every chart type in light, dark, mobile and RTL.

## Extending it

A chart type is an object with three optional pieces:

```ts
interface ChartRenderer {
  id: string;
  priority?: number;
  axes?: 'xy' | 'polar' | 'none';
  test?(spec: ChartSpec): boolean;
  layout(context: ChartRenderContext): ChartGeometry;
  hitTest?(context, geometry, x, y): ChartHit | null;
  legend?(context): readonly ChartLegendItem[];
}
```

`layout` must be pure: same arguments, same geometry, no DOM access. Renderers
return marks (`path`, `rect`, `circle`, `arc`), never text, `aria-*` or nodes, so
a third-party renderer cannot bypass the accessibility contract.

```ts
import { registerChartRenderer, type ChartRenderer } from '@lumbre-ui/components/chart';

const scatter: ChartRenderer = {
  id: 'scatter',
  axes: 'xy',
  layout: ({ spec, scales }) => ({
    marks: spec.series.flatMap((series, index) =>
      (series.points ?? []).map((point) => ({
        kind: 'circle' as const,
        cx: scales.x?.map(point.x) ?? 0,
        cy: scales.y?.map(point.y) ?? 0,
        r: 4,
        series: index,
      })),
    ),
  }),
};

registerChartRenderer(scatter);
```

Extra scales register the same way (`registerChartScale('log', factory)`), and
`chart-renderer.test.ts` runs the same conformance suite over every registered
renderer: determinism, finite numbers, marks inside the plot, no text and a null
hit outside the data area.

Geographic charts are a renderer too (`geo`), while an interactive map with
tiles, pan and zoom is a separate element; see
[ADR 0008](../adr/0008-graficos-extensibles.md).

## Next increments

Stacked and percent variants are **built into the data model**, not renderer
options and not a new hook: stacking changes which value is drawn and the y
domain, and both belong to the model.

- `ChartSpec.stack: 'none' | 'grouped' | 'stacked' | 'percent'` becomes an
  element property.
- `chart-model` exposes `stackPoints(spec, seriesIndex)` (each point carries
  `y0`, the previous cumulative value) and `valueDomain(spec)` (the y extent,
  or `[0, 100]` for `percent`).
- The element keeps deriving the y domain from the model, so no renderer has to
  declare a domain and the renderer contract stays at `layout`, `hitTest` and
  `legend`.
- `bar` and `area` draw between `y0` and `y`; the accessible table keeps showing
  the real per-series value.
- `percent` also drives the tick format, so the axis reads `0 %` … `100 %`.
- `line` and the polar renderers ignore `stack`; document it instead of silently
  changing their geometry.

Mixed signs still need a decision: either a diverging stack or a documented
fallback to grouped. Grouped bars stay the default. This is deliberately out of
scope for the first version: the model change touches every renderer's data
access and deserves its own review.
