# Color swatch

Status: **experimental**.

`<lm-color-swatch>` is a presentational color chip. It shows translucency over a
checkerboard, supports an optional accessible label and a selected indicator,
and never owns interaction. Wrap it in a button when it should be selectable.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/color-swatch';
```

## Examples

```html
<lm-color-swatch color="#4666e0" label="Accent"></lm-color-swatch>
<lm-color-swatch color="#4666e080" size="lg"></lm-color-swatch>
<lm-color-swatch color="#16181d" selected></lm-color-swatch>
```

## API

| Attribute  | Property   | Type             | Default | Description                              |
| ---------- | ---------- | ---------------- | ------- | ---------------------------------------- |
| `color`    | `color`    | `string`         | `""`    | Any CSS color; hex is normalized         |
| `label`    | `label`    | `string`         | `""`    | Accessible label; empty hides it from AT |
| `selected` | `selected` | `boolean`        | `false` | Shows the selected check                 |
| `disabled` | `disabled` | `boolean`        | `false` | Dims the chip                            |
| `size`     | `size`     | `sm \| md \| lg` | `md`    | Chip size                                |

### Parts

| Part     | Description        |
| -------- | ------------------ |
| `swatch` | The color chip     |
| `check`  | The selected check |

### CSS custom properties

| Property                  | Description |
| ------------------------- | ----------- |
| `--lm-colorswatch-size`   | Chip size   |
| `--lm-colorswatch-radius` | Chip radius |

## Contract

- Public: attributes, properties, parts and documented CSS properties.
- Private: shadow DOM structure and class names.
- The swatch is presentational; selection and keyboard behavior belong to the
  parent control.

## Accessibility

- The chip is decorative (`aria-hidden="true"`) unless `label` is set, in which case it exposes `role="img"` and the label.
- Selection uses a visible check glyph with an `aria-hidden` indicator, so selection is never conveyed by color alone.
- Disabled swatches dim the chip and expose their unavailable state without removing the accessible label.
- Wrap the swatch in a native button or `lm-button` when it must be selectable; the swatch itself is non-interactive.
- Transparency uses a checkerboard background so translucent colors remain distinguishable in light and dark themes.
- The component has no built-in copy, so it needs no localization; the `label`
  is application-provided and updates with the host property.
- Sizing and the checkerboard are direction-agnostic and stay inside narrow
  viewports in RTL and LTR.
- The swatch has no animations or transitions, so reduced motion needs no
  override. Forced-colors mode maps the chip border to `CanvasText`, the
  selected outline to `Highlight` and the check contrast to `HighlightText`.

## Related

- [Color picker](./color-picker.md)
- [API guidelines](../api-guidelines.md)
