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
```

## API

### Attributes and properties

| Attribute       | Property       | Type             | Default | Description                                   |
| --------------- | -------------- | ---------------- | ------- | --------------------------------------------- |
| `size`          | `size`         | `sm \| md \| lg` | `md`    | Control size                                  |
| `name`          | `name`         | `string`         | `""`    | Form field name                               |
| `value`         | `value`        | `string`         | `"50"`  | Current value                                 |
| `min`           | `min`          | `string`         | `"0"`   | Minimum value                                 |
| `max`           | `max`          | `string`         | `"100"` | Maximum value                                 |
| `step`          | `step`         | `string`         | `"1"`   | Step increment                                |
| `label`         | `label`        | `string`         | `""`    | Visible label                                 |
| `help-text`     | `helpText`     | `string`         | `""`    | Help text below the slider                    |
| `error-message` | `errorMessage` | `string`         | `""`    | Message used when invalid                     |
| `show-value`    | `showValue`    | `boolean`        | `true`  | Shows the numeric value                       |
| `disabled`      | `disabled`     | `boolean`        | `false` | Disables interaction                          |
| `invalid`       | `invalid`      | `boolean`        | `false` | Forces the invalid state                      |
| `aria-label`    | `ariaLabel`    | `string`         | `""`    | Accessible name when no visible label is used |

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

## Forms

`<lm-slider>` is form-associated. It submits `name=value`, implements `formResetCallback`, `formStateRestoreCallback` and `formDisabledCallback`, and supports custom validity through `setCustomValidity()`.

## Keyboard and accessibility

- Arrow keys adjust by `step`; Page Up/Page Down and Home/End use the native range behavior.
- The native range exposes its value to assistive technology; the visible number is decorative.
- The label is associated with the input and help/error text uses `aria-describedby`.
- `prefers-reduced-motion`, `forced-colors` and RTL are supported.

## Contract

- Public: attributes, properties, methods, events, slots, parts and documented CSS properties.
- Private: shadow DOM structure, class names, ids and controllers.
- The Custom Elements Manifest is generated at `packages/components/custom-elements.json`.

## Related

- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
- [Form controls](../form-controls.md)
- [Select](./select.md)
