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

| Subpath                                            | Renderers                                                  | Budget |
| -------------------------------------------------- | ---------------------------------------------------------- | ------ |
| `@lumbre-ui/components/chart`                      | Element, contract, registry, linear and band scales        | 8 kB   |
| `@lumbre-ui/components/chart/renderers/xy`         | `line`, `bar`, `area`                                      | 2 kB   |
| `@lumbre-ui/components/chart/renderers/polar`      | `pie`, `donut`                                             | 2 kB   |
| `@lumbre-ui/components/chart/renderers/heatmap`    | `heatmap`                                                  | 976 B  |
| `@lumbre-ui/components/chart/renderers/choropleth` | `choropleth` (polígonos proyectados con proyección opt-in) | 2 kB   |
| `@lumbre-ui/components/chart/projections`          | `equirectangularProjection`, `mercatorProjection`          | 2 kB   |
| `@lumbre-ui/components/chart/renderers/all`        | Every built-in renderer                                    | 4 kB   |

The site registers the whole catalog in `apps/site/src/playground/sections/chart.ts`.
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

Heatmap: a categorical matrix where each series is a row and each category a
column. It opts into `@lumbre-ui/components/chart/renderers/heatmap`, uses the
first series color at an opacity derived from the value and replaces the legend
with a sequential scale:

```ts
import { heatmapChartRenderer } from '@lumbre-ui/components/chart/renderers/heatmap';

registerChartRenderer(heatmapChartRenderer);
```

```html
<lm-chart type="heatmap" label="Commits by weekday and hour" x-label="Hour"></lm-chart>
```

```ts
chart.categories = ['08', '10', '12', '14'];
chart.series = [
  { id: 'mon', label: 'Mon', values: [4, 9, 14, 11] },
  { id: 'tue', label: 'Tue', values: [6, 12, 18, 15] },
];
```

`heatmap` requires `categories`; with numeric points it declines to render and
the element falls back to the table and unsupported message. `stack` is ignored
because the value axis is not spatial. Row labels come from each series label
and column labels from `categories`; the accessible table keeps every raw cell
value.

Choropleth with an opt-in projection:

```ts
import { choroplethChartRenderer } from '@lumbre-ui/components/chart/renderers/choropleth';
import { mercatorProjection } from '@lumbre-ui/components/chart/projections';

registerChartRenderer(choroplethChartRenderer);
```

```html
<lm-chart type="choropleth" label="Population by region"></lm-chart>
```

```ts
chart.categories = ['nw', 'ne'];
chart.series = [{ id: 'population', label: 'Population', values: [12, 24] }];
chart.geo = {
  projection: mercatorProjection,
  features: [
    {
      id: 'nw',
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-10, 48],
            [0, 48],
            [0, 58],
            [-10, 58],
            [-10, 48],
          ],
        ],
      },
    },
    // `ne`, ...
  ],
};
```

Features accept `Polygon` and `MultiPolygon` GeoJSON geometry with optional
holes; `feature.id` (falling back to the feature index) matches a `categories`
entry and its value comes from the first series. Regions without a value render
at the minimum opacity. The projection is an object with `{ id, project(lon,
lat) }` returning `[x, y]` in math coordinates (y grows north); the renderer
fits all projected bounds into the plot. Despite the name, `choropleth` is not limited to geography: any projected
polygon features work, including schematic regions or floor plans. Without
`geo.projection` or features the chart keeps the table and the unsupported
message. Only registering `chart/renderers/choropleth` does not import any
projection or map data.

Loading and empty states:

```html
<lm-chart type="bar" loading label="Loading revenue"></lm-chart>
<lm-chart type="bar" empty-text="No revenue yet" label="Revenue"></lm-chart>
```

Stacked bars, percent shares and diverging stacks:

```html
<lm-chart type="bar" stack="stacked" label="Revenue by quarter"></lm-chart>
<lm-chart type="bar" stack="percent" label="Revenue share"></lm-chart>
<lm-chart type="area" stack="stacked" label="Revenue trend"></lm-chart>
```

`stack` is a data decision, not a renderer option: the model turns each value
into a share or accumulates it, and the element derives the axis from that. The
positive and negative sides stack independently, so a series with mixed signs
reads as a diverging stack instead of collapsing to zero.

The accessible table always lists the original value per series, never the
cumulative one. `line` draws the cumulative top when it is stacked; `pie` and
`donut` ignore `stack`.

## API

| Attribute    | Property      | Type                               | Default             | Description                                        |
| ------------ | ------------- | ---------------------------------- | ------------------- | -------------------------------------------------- |
| `type`       | `type`        | `string`                           | `''`                | Renderer id                                        |
| —            | `series`      | `readonly ChartSeries[]`           | `[]`                | Series to plot                                     |
| —            | `categories`  | `readonly string[]`                | `[]`                | Labels of the categorical x axis and table columns |
| —            | `geo`         | `ChartGeo \| undefined`            | —                   | Features and projection for the `geo` renderer     |
| `label`      | `label`       | `string`                           | `''`                | Accessible name and table caption                  |
| `x-label`    | `xLabel`      | `string`                           | `''`                | X axis title                                       |
| `y-label`    | `yLabel`      | `string`                           | `''`                | Y axis title                                       |
| `x-min`      | `xMin`        | `number`                           | —                   | Lower x bound                                      |
| `x-max`      | `xMax`        | `number`                           | —                   | Upper x bound                                      |
| `y-min`      | `yMin`        | `number`                           | —                   | Lower y bound                                      |
| `y-max`      | `yMax`        | `number`                           | —                   | Upper y bound                                      |
| `stack`      | `stack`       | `'none' \| 'stacked' \| 'percent'` | `'none'`            | Stacks series on the value axis                    |
| `legend`     | `legend`      | `boolean`                          | `true`              | Shows the legend                                   |
| `grid`       | `grid`        | `boolean`                          | `true`              | Shows horizontal grid lines                        |
| `loading`    | `loading`     | `boolean`                          | `false`             | Shows the loading state                            |
| `empty-text` | `emptyText`   | `string`                           | `''`                | Overrides the empty message                        |
| —            | `formatValue` | `(value: number) => string`        | `Intl.NumberFormat` | Formats ticks, legend and table cells              |
| —            | `renderers`   | `readonly ChartRenderer[]`         | `[]`                | Instance renderers, before the global registry     |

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
| `tooltip`     | Pointer tooltip fed by `hitTest`      |
| `table`       | The visually hidden data table        |
| `message`     | Empty, loading or unsupported message |

Component tokens: `--lm-chart-aspect-ratio`, `--lm-chart-animation-ms`, `--lm-chart-height`,
`--lm-chart-gap`, `--lm-chart-fg`, `--lm-chart-font`, `--lm-chart-grid`,
`--lm-chart-axis`, `--lm-chart-surface`, `--lm-chart-swatch-color` and
`--lm-chart-series-1` … `--lm-chart-series-6` via the `color.chart.*` tokens.

## Tooltip

Hovering the plot calls the renderer's `hitTest` with frame coordinates and
shows `series · category: value` (or `series · x: value` for numeric axes),
formatted with `formatValue`. The tooltip always reports the original datum
value, even under `stack="stacked"` or `stack="percent"`, matching the
accessible table. Leaving the plot, moving over empty space or switching to
loading hides it.

The tooltip is visual and lives inside the `aria-hidden` plot; the data table
remains the accessible source of truth, so screen reader and keyboard users do
not depend on pointer hover. Renderers without `hitTest` simply show no tooltip.

On touch devices a tap on the plot pins the tooltip until the next tap outside
the chart; scrolling cancels it. Hover and tap share the same `hitTest` and the
same original-value content.

## Animated updates

Replacing `series` or `geo` animates marks from the previous geometry to the
new one with an ease-out curve. Rectangles interpolate position and size, paths
interpolate their coordinates when the structure matches, and circles/arcs
interpolate their geometry. When the structure is incompatible (mark count or
kind changes, for example a data set with another number of series), the new
marks fade in instead of morphing wrongly.

The duration comes from `--lm-chart-animation-ms` (default `320`); set it to
`0` to disable animation. `prefers-reduced-motion: reduce` always disables it.
The tooltip, legend and data table read the target values immediately.

## Accessibility

- The figure carries the accessible name and the visually hidden table carries
  the same caption.
- The table lists every category and series value; the SVG is `aria-hidden`.
- Axis labels are HTML, so they scale with user font settings and survive
  `forced-colors`.
- Marks use `vector-effect="non-scaling-stroke"` and a 2:1 frame, so geometry
  stays identical between the server render and the client render.
- Series can be separated with patterns, not only color.
- Sequential scales such as `heatmap` never rely on color alone: the legend
  shows the scale and the accessible table lists every raw cell value.
- `apps/site` runs axe over every chart type in light, dark, mobile and RTL.
- Default accessible copy (legend name, data-table caption, category/value
  headers, loading, empty and unsupported messages) is localized through
  `msg()`, and numeric labels use the active locale.
- Axis and tooltip layout uses logical inline positions and the 2:1 frame
  scales inside narrow containers without document overflow; RTL keeps the plot
  inside the viewport.
- The chart has no CSS animations; mark animation is driven by
  `requestAnimationFrame` and is disabled entirely under
  `prefers-reduced-motion: reduce`.
- Forced-colors mode maps grid lines, marks and legend swatches to `CanvasText`.

## Extending it

A chart type is an object with three optional pieces:

```ts
interface ChartRenderer {
  id: string;
  priority?: number;
  axes?: 'xy' | 'polar' | 'matrix' | 'none';
  test?(spec: ChartSpec): boolean;
  layout(context: ChartRenderContext): ChartGeometry;
  hitTest?(context, geometry, x, y): ChartHit | null;
  legend?(context): readonly ChartLegendItem[];
}
```

`layout` must be pure: same arguments, same geometry, no DOM access. Renderers
return marks (`path`, `rect`, `circle`, `arc`), never text, `aria-*` or nodes, so
a third-party renderer cannot bypass the accessibility contract. Axis models are
`xy` (linear value axis), `polar` (pie and donut), `matrix` (category columns
and series rows, with no numeric y grid) and `none`. Rect marks and legend items
accept an optional `opacity` for sequential scales; it is geometry, not text.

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

- **Tooltip and legend toggling.** `hitTest()` is already part of the contract
  and used by tests but not yet wired to a pointer surface; the tooltip will be
  an enhancement on top of the table, never its replacement.
- **Geographic charts.** A `geo` renderer plus opt-in projections in
  `chart/projections`; an interactive map with tiles, pan and zoom stays a
  separate element, as [ADR 0008](../adr/0008-graficos-extensibles.md) explains.
- **Extra scales.** Time and logarithmic axes register through
  `registerChartScale`, so the renderer contract does not change.

## Related

- [Map](./map.md)
- [Sparkline](./sparkline.md)
- [Table](./table.md)
- [API guidelines](../api-guidelines.md)
