# Slider

Status: **experimental**.

`<lm-slider>` is a form-associated range slider with a label, optional value display and native keyboard support.

## Installation

```bash
bun add @lumbre-ui/components @lumbre-ui/core lit
```

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/slider';
```

## Examples

```html
<lm-slider label="Volume" name="volume"></lm-slider>

<lm-slider
  label="Volume"
  name="volume"
  min="0"
  max="11"
  step="1"
  value="7"
  help-text="Applies to the current output."
></lm-slider>

<lm-slider label="Progress" name="progress" disabled></lm-slider>

<lm-slider label="Volume" name="volume" invalid error-message="Value out of range."></lm-slider>

<lm-slider label="Volume" name="volume" min="0" max="100" levels="10"></lm-slider>

<lm-slider
  label="Zoom"
  name="zoom"
  min="0"
  max="100"
  step="10"
  sticky-points="0:3, 50:8, 100:3"
  sticky-threshold="2"
></lm-slider>

<lm-slider
  label="Zoom"
  name="zoom-continuous"
  min="0"
  max="100"
  step="any"
  sticky-points="0:2, 50:4, 100:2"
  help-text="Continuous movement with predefined control points."
></lm-slider>
```

`levels` defines equal fixed increments and takes precedence over `step`: with `min="0"`, `max="100"` and `levels="10"` the slider moves in steps of 10.

`sticky-points` accepts a comma- or space-separated list. Each entry is `value` or `value:threshold`; thresholds are absolute distances in value units, and each point can use a different interval. `sticky-threshold` sets the default for entries without one. The closest point inside its threshold wins; ties go to the lower value. Sticky values may sit off the step grid. Snapping applies to pointer input, keyboard adjustments and programmatic value changes. The attribute grammar is intentionally limited to `value[:threshold]`; use the `stickyPoints` property for object configurations.

Sticky points do not force a grid. With `step="any"`, the slider stays continuous and only snaps while the value is inside a point's threshold.

## API

### Attributes and properties

| Attribute          | Property          | Type                        | Default | Description                                      |
| ------------------ | ----------------- | --------------------------- | ------- | ------------------------------------------------ |
| `size`             | `size`            | `sm \| md \| lg`            | `md`    | Control size                                     |
| `name`             | `name`            | `string`                    | `""`    | Form field name                                  |
| `value`            | `value`           | `string`                    | `"50"`  | Current value                                    |
| `min`              | `min`             | `string`                    | `"0"`   | Minimum value                                    |
| `max`              | `max`             | `string`                    | `"100"` | Maximum value                                    |
| `step`             | `step`            | `string`                    | `"1"`   | Step increment, or `any`                         |
| `levels`           | `levels`          | `number`                    | `0`     | Equal intervals between min/max; 0 disables      |
| `sticky-points`    | `stickyPoints`    | `(number \| StickyPoint)[]` | `[]`    | Sticky values with optional per-point thresholds |
| `sticky-threshold` | `stickyThreshold` | `number`                    | `0`     | Default sticky capture distance in value units   |
| `label`            | `label`           | `string`                    | `""`    | Visible label                                    |
| `help-text`        | `helpText`        | `string`                    | `""`    | Help text below the slider                       |
| `error-message`    | `errorMessage`    | `string`                    | `""`    | Message used when invalid                        |
| `show-value`       | `showValue`       | `boolean`                   | `true`  | Shows the numeric value                          |
| `disabled`         | `disabled`        | `boolean`                   | `false` | Disables interaction                             |
| `invalid`          | `invalid`         | `boolean`                   | `false` | Forces the invalid state                         |
| `aria-label`       | `ariaLabel`       | `string`                    | `""`    | Accessible name when no visible label is used    |

`valueAsNumber` is available as a convenience property. Because `show-value` is a presence boolean, set `showValue = false` from JavaScript to hide the value; `show-value="false"` still counts as present.

### Events

| Event       | Detail                                     | Description                           |
| ----------- | ------------------------------------------ | ------------------------------------- |
| `lm-input`  | `{ value: string, valueAsNumber: number }` | Emitted on every value change         |
| `lm-change` | `{ value: string, valueAsNumber: number }` | Emitted when the user commits a value |

### Properties

| Property            | Type                      | Description                            |
| ------------------- | ------------------------- | -------------------------------------- |
| `valueAsNumber`     | `number`                  | Numeric getter/setter; updates `value` |
| `form`              | `HTMLFormElement \| null` | Associated form                        |
| `validationMessage` | `string`                  | Current validation message             |

### Methods

| Method                       | Description                                                  |
| ---------------------------- | ------------------------------------------------------------ |
| `focus(options?)`            | Focuses the native range                                     |
| `blur()`                     | Blurs the native range                                       |
| `checkValidity()`            | Validates without revealing the error                        |
| `reportValidity()`           | Validates and reveals the message                            |
| `setCustomValidity(message)` | Sets a custom error; empty clears it                         |
| `markTouched()`              | Reveals validation errors after interaction                  |
| `isDisabled`                 | Effective disabled state, including a disabled fieldset/form |

### Slots

| Slot        | Description                         |
| ----------- | ----------------------------------- |
| `label`     | Label content; wins over `label`    |
| `help-text` | Help content; wins over `help-text` |

### Parts

| Part        | Description                    |
| ----------- | ------------------------------ |
| `field`     | Label, slider and help wrapper |
| `label`     | Visible label                  |
| `value`     | Displayed numeric value        |
| `slider`    | Native range input             |
| `help-text` | Help or error message          |

### CSS custom properties

| Property             | Description                  |
| -------------------- | ---------------------------- |
| `--lm-slider-accent` | Filled track and thumb color |
| `--lm-slider-track`  | Empty track color            |
| `--lm-slider-thumb`  | Thumb border color           |

## Sticky points

From JavaScript, pass objects to set per-point thresholds:

```ts
slider.stickyPoints = [
  { value: 0, threshold: 3 },
  { value: 45, threshold: 6 },
  { value: 100, threshold: 3 },
];
slider.stickyThreshold = 2;
```

The same resolution is available in `@lumbre-ui/core` for panels, drag handles and any position-based surface:

```ts
import { resolveStickyPoint } from '@lumbre-ui/core';

const { value, point, snapped } = resolveStickyPoint(position, {
  points: [
    { value: 240, threshold: 8 },
    { value: 360, threshold: 12 },
  ],
  min: 0,
  max: 600,
  step: 1,
});
```

When sticky points are configured, the native input uses `step="any"` so off-grid sticky values stay reachable; the slider handles Arrow keys, Page Up/Down, Home and End itself, preserving the effective step and RTL.

## Forms

`<lm-slider>` is form-associated. It submits `name=value`, implements `formResetCallback`, `formStateRestoreCallback` and `formDisabledCallback`, and supports custom validity through `setCustomValidity()`.

## Keyboard and accessibility

- Arrow keys adjust by `step` or the step derived from `levels`; Page Up/Down move ten steps and Home/End jump to the bounds.
- With sticky points, keyboard adjustments also snap through the same thresholds, including off-grid points.
- The native range exposes its value to assistive technology; the visible number is decorative.
- The label is associated with the input and help/error text uses `aria-describedby`.
- The slider has no animations or transitions, so reduced motion needs no
  override; forced-colors maps the track, thumb and errors to `ButtonText`,
  `Highlight`, `Canvas` and `Mark`.
- RTL mirrors the track fill and swaps the Arrow Left/Right direction, and the
  control fills its container on narrow viewports.
- Invalid messages are localized through `msg()`, and sizes, disabled, invalid
  and sticky-point states are covered.

## Contract

- Public: attributes, properties, methods, events, slots, parts and documented CSS properties.
- Private: shadow DOM structure, class names, ids and controllers.
- The Custom Elements Manifest is generated at `packages/components/custom-elements.json`.

## Related

- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
- [Form controls](../form-controls.md)
- [Select](./select.md)
