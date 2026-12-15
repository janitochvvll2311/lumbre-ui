# Radio group

Status: **experimental**.

`<lm-radio-group>` manages a set of `<lm-radio>` options with a shared name, value, validation, roving tabindex and arrow-key navigation. The group is form-associated and renders a native `<fieldset>` with a `<legend>`.

## Installation

```bash
bun add @lumbre-ui/components @lumbre-ui/core lit
```

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/radio-group';
```

## Examples

```html
<lm-radio-group label="Plan" name="plan">
  <lm-radio value="free">Free</lm-radio>
  <lm-radio value="pro">Pro</lm-radio>
  <lm-radio value="team">Team</lm-radio>
</lm-radio-group>
```

Horizontal layout and help text:

```html
<lm-radio-group
  label="Billing"
  name="billing"
  orientation="horizontal"
  help-text="You can change this later."
>
  <lm-radio value="monthly">Monthly</lm-radio>
  <lm-radio value="yearly">Yearly</lm-radio>
</lm-radio-group>
```

Required and invalid:

```html
<lm-radio-group label="Plan" name="plan" required>...</lm-radio-group>

<lm-radio-group label="Plan" name="plan" invalid error-message="Select a plan to continue.">
  ...
</lm-radio-group>
```

## API

### `lm-radio-group` attributes and properties

| Attribute       | Property       | Type                     | Default    | Description                                   |
| --------------- | -------------- | ------------------------ | ---------- | --------------------------------------------- |
| `orientation`   | `orientation`  | `vertical \| horizontal` | `vertical` | Layout direction                              |
| `size`          | `size`         | `sm \| md \| lg`         | `md`       | Size forwarded to options                     |
| `name`          | `name`         | `string`                 | `""`       | Form field name                               |
| `value`         | `value`        | `string`                 | `""`       | Selected value                                |
| `label`         | `label`        | `string`                 | `""`       | Group label                                   |
| `help-text`     | `helpText`     | `string`                 | `""`       | Help text below the options                   |
| `error-message` | `errorMessage` | `string`                 | `""`       | Message used when invalid                     |
| `required`      | `required`     | `boolean`                | `false`    | Requires a selection                          |
| `disabled`      | `disabled`     | `boolean`                | `false`    | Disables the group                            |
| `invalid`       | `invalid`      | `boolean`                | `false`    | Forces the invalid state                      |
| `aria-label`    | `ariaLabel`    | `string`                 | `""`       | Accessible name when no visible label is used |

### `lm-radio` attributes and properties

| Attribute       | Property       | Type             | Default | Description                                    |
| --------------- | -------------- | ---------------- | ------- | ---------------------------------------------- |
| `value`         | `value`        | `string`         | `""`    | Value submitted when selected                  |
| `checked`       | `checked`      | `boolean`        | `false` | Selected state, managed by the group           |
| `disabled`      | `disabled`     | `boolean`        | `false` | Disables the option                            |
| `invalid`       | `invalid`      | `boolean`        | `false` | Marks the option as invalid                    |
| `error-message` | `errorMessage` | `string`         | `""`    | Error message shown when the option is invalid |
| `size`          | `size`         | `sm \| md \| lg` | `md`    | Control size                                   |
| `label`         | `label`        | `string`         | `""`    | Visible label                                  |
| `aria-label`    | `ariaLabel`    | `string`         | `""`    | Accessible name when no visible label is used  |

### Events

| Event       | Detail              | Description                              |
| ----------- | ------------------- | ---------------------------------------- |
| `lm-change` | `{ value: string }` | Emitted when the selected option changes |

### Methods

| Method                       | Description                                          |
| ---------------------------- | ---------------------------------------------------- |
| `focus(options?)`            | Focuses the selected option or the first enabled one |
| `blur()`                     | Blurs the active option                              |
| `checkValidity()`            | Validates without revealing the error                |
| `reportValidity()`           | Validates and reveals the message                    |
| `setCustomValidity(message)` | Sets a custom error; empty clears it                 |
| `form`                       | Associated form, or `null`                           |
| `validationMessage`          | Current validation message                           |

### Slots

| Slot        | Description                         |
| ----------- | ----------------------------------- |
| default     | `lm-radio` options                  |
| `label`     | Group label; wins over `label`      |
| `help-text` | Help content; wins over `help-text` |

### Parts

| Part        | Description           |
| ----------- | --------------------- |
| `field`     | Fieldset wrapper      |
| `label`     | Legend                |
| `required`  | Required indicator    |
| `options`   | Options wrapper       |
| `help-text` | Help or error message |

### `lm-radio` parts

| Part        | Description                            |
| ----------- | -------------------------------------- |
| `field`     | Field wrapper                          |
| `control`   | Radio and label row                    |
| `indicator` | Visual radio wrapper                   |
| `dot`       | Selected inner dot                     |
| `input`     | Native radio (visually hidden overlay) |
| `label`     | Visible label                          |
| `help-text` | Help or error message                  |

### CSS custom properties

Group:

| Property                       | Description                  |
| ------------------------------ | ---------------------------- |
| `--lm-radio-group-gap`         | Gap between vertical options |
| `--lm-radio-group-font-family` | Label and help font          |

`lm-radio`:

| Property                 | Description                   |
| ------------------------ | ----------------------------- |
| `--lm-radio-size`        | Radio width and height        |
| `--lm-radio-gap`         | Gap between radio and label   |
| `--lm-radio-font-family` | Label font                    |
| `--lm-radio-font-size`   | Label size                    |
| `--lm-radio-line-height` | Label line height             |
| `--lm-radio-duration`    | Transition duration           |
| `--lm-radio-easing`      | Transition easing             |
| `--lm-radio-fg`          | Label color                   |
| `--lm-radio-bg`          | Unchecked background          |
| `--lm-radio-border`      | Unchecked border color        |
| `--lm-radio-accent`      | Selected border and dot color |

## Forms

`<lm-radio-group>` is form-associated. The selected option submits `name=value`; no selection submits nothing. It implements `formResetCallback`, `formStateRestoreCallback` and `formDisabledCallback`.

Clicking the selected option again clears the selection and emits `lm-change` with `value: ""`; keyboard activation does not clear it. Validation covers `required` and custom errors. Invalid groups set `aria-invalid="true"` and expose the message with `aria-describedby`. Errors are announced through a persistent polite status region.

## Keyboard and accessibility

- The group uses a roving tabindex: Tab enters at the selected option or the first enabled one.
- Arrow keys move to the next/previous enabled option and select it.
- Home and End jump to the first and last enabled option.
- Clicking the selected option again deselects it; keyboard activation keeps the selection, following the ARIA radio pattern.
- Disabled options are skipped and removed from the tab order.
- The fieldset/legend relationship provides the group name; options are native radio inputs.
- When the group is invalid, focused radios use the danger focus ring.
- Required and invalid messages are localized through `msg()`.
- Horizontal groups use flex wrapping and logical properties, so RTL flips the
  option order and narrow viewports wrap instead of overflowing.
- Radios disable their transitions under `prefers-reduced-motion`;
  forced-colors mode maps borders, selection, focus and errors to `Mark`,
  `Highlight` and `HighlightText`. The group itself has no animations.

## Contract

- Public: attributes, properties, methods, `lm-change`, slots, parts and documented CSS properties.
- Private: shadow DOM structure, class names, ids and controllers.
- The Custom Elements Manifest is generated at `packages/components/custom-elements.json`.

## Related

- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
- [Form controls](../form-controls.md)
- [Checkbox](./checkbox.md)
