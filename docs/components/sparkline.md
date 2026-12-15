# Sparkline

Status: **experimental**.

`<lm-sparkline>` is a compact inline trend for table cells, metric cards and
inline text. It is a separate element from `lm-chart`: it has no axes, grid,
legend, tooltip or data table, and it is not an interactive chart. For readable
charts use [`lm-chart`](./chart.md).

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '@lumbre-ui/components/sparkline';
```

## Examples

```html
<lm-sparkline
  label="Revenue trend"
  value-label="Revenue up 20% to 30"
  .values="${[10,"
  20,
  15,
  30,
  25]}
></lm-sparkline>

<lm-sparkline type="area" label="Latency" .values="${[12," 16, 14, 18, 15]}></lm-sparkline>
<lm-sparkline type="bar" label="Requests" .values="${[4," 8, 6, 12, 9]}></lm-sparkline>
```

Empty and error states:

```html
<lm-sparkline label="No samples" .values="${[]}"></lm-sparkline>
<lm-sparkline label="Broken series" error error-text="Could not load trend"></lm-sparkline>
```

## API

| Attribute     | Property     | Type                  | Default | Description                                            |
| ------------- | ------------ | --------------------- | ------- | ------------------------------------------------------ |
| `type`        | `type`       | `line \| area \| bar` | `line`  | Compact trend shape                                    |
| `values`      | `values`     | `readonly number[]`   | `[]`    | Values from oldest to newest                           |
| `label`       | `label`      | `string`              | `""`    | Accessible name of the metric or series                |
| `value-label` | `valueLabel` | `string`              | `""`    | Accessible current value or summary; wins over `label` |
| `min`         | `min`        | `number`              | —       | Lower bound of the value domain                        |
| `max`         | `max`        | `number`              | —       | Upper bound of the value domain                        |
| `error`       | `error`      | `boolean`             | `false` | Shows the error state                                  |
| `empty-text`  | `emptyText`  | `string`              | `""`    | Overrides the empty message                            |
| `error-text`  | `errorText`  | `string`              | `""`    | Overrides the error message                            |

Parts: `base`, `mark`, `message`.

CSS custom properties: `--lm-sparkline-width`, `--lm-sparkline-height`,
`--lm-sparkline-color`, `--lm-sparkline-fill`, `--lm-sparkline-stroke`.

## Accessibility

- Renders an SVG with `role="img"` and an accessible name from `value-label`,
  `label` or the localized `Sparkline` fallback.
- The sparkline is decorative in the DOM and exposes no keyboard focus, tooltip
  or table; pair it with visible text when the trend carries information.
- Empty and error messages are visible text; the error state uses
  `role="alert"`.
- `forced-colors` uses system colors (`CanvasText`) for marks.
- The fallback accessible name, empty message and error message are localized
  through `msg()` (`Minigráfico`, `Sin datos`, `No se pudo renderizar` in
  Spanish); explicit labels and values come from the application.
- Empty and error messages are visible text and the error state uses
  `role="alert"`; the SVG stays non-interactive.
- No motion is required for the component to work; there are no animations or
  transitions, and the compact layout stays within narrow RTL or LTR containers.

## Related

- [Chart](./chart.md)
- [Progress](./progress.md)
