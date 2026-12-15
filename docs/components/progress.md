# Progress

Status: **experimental**.

`<lm-progress>` is a linear or circular progress indicator for determinate and
indeterminate work.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/progress';
```

## Examples

```html
<lm-progress label="Upload" value="40"></lm-progress>
<lm-progress label="Upload" value="40" show-value></lm-progress>
<lm-progress label="Saving" indeterminate></lm-progress>
<lm-progress label="Storage" type="circular" value="72"></lm-progress>
```

Tones:

```html
<lm-progress tone="success" value="100"></lm-progress>
<lm-progress tone="danger" value="15"></lm-progress>
```

## API

| Attribute       | Property        | Type                                      | Default   | Description          |
| --------------- | --------------- | ----------------------------------------- | --------- | -------------------- |
| `type`          | `type`          | `linear \| circular`                      | `linear`  | Shape                |
| `tone`          | `tone`          | `primary \| success \| warning \| danger` | `primary` | Indicator color      |
| `value`         | `value`         | `number`                                  | `0`       | Current value        |
| `max`           | `max`           | `number`                                  | `100`     | Maximum value        |
| `indeterminate` | `indeterminate` | `boolean`                                 | `false`   | Continuous animation |
| `show-value`    | `showValue`     | `boolean`                                 | `false`   | Shows the percentage |
| `label`         | `label`         | `string`                                  | `""`      | Accessible name      |

CSS custom properties: `--lm-progress-height`, `--lm-progress-size`,
`--lm-progress-track`, `--lm-progress-accent`.

## Accessibility

- Renders `role="progressbar"` with `aria-valuemin`, `aria-valuemax` and
  `aria-valuenow`.
- Indeterminate mode omits `aria-valuenow`.
- The label or the localized `Loading` fallback (`Cargando` in Spanish)
  provides the accessible name.
- `prefers-reduced-motion` disables the indeterminate animations and the bar and
  indicator transitions.
- The linear row and value label mirror in RTL and fill the available width on
  narrow viewports; circular indicators keep their intrinsic size.
- Forced-colors mode maps the track, bar and indicator to `CanvasText` and
  `Highlight`. Linear, circular, indeterminate and tone states are covered.

## Related

- [Spinner](./spinner.md)
- [Skeleton](./skeleton.md)
