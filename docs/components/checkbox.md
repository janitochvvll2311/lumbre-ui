# Checkbox

Status: **experimental**.

`<lm-checkbox>` wraps a native checkbox with a visible label, help text and accessible error messaging. It participates in forms through `ElementInternals` and submits its `value` only when checked.

## Installation

```bash
bun add @lumbre-ui/components @lumbre-ui/core lit
```

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/checkbox';
```

## Examples

```html
<lm-checkbox label="Subscribe to updates" name="newsletter"></lm-checkbox>

<lm-checkbox label="Subscribe" name="newsletter" help-text="One email per week."></lm-checkbox>

<lm-checkbox label="Accept terms" name="terms" required></lm-checkbox>

<lm-checkbox
  label="Accept terms"
  name="terms"
  invalid
  error-message="You must accept the terms."
></lm-checkbox>
```

Indeterminate state:

```html
<lm-checkbox label="Select all" indeterminate></lm-checkbox>
```

## API

### Attributes and properties

| Attribute       | Property        | Type             | Default | Description                                   |
| --------------- | --------------- | ---------------- | ------- | --------------------------------------------- |
| `size`          | `size`          | `sm \| md \| lg` | `md`    | Control size                                  |
| `name`          | `name`          | `string`         | `""`    | Form field name                               |
| `value`         | `value`         | `string`         | `"on"`  | Value submitted when checked                  |
| `checked`       | `checked`       | `boolean`        | `false` | Checked state                                 |
| `indeterminate` | `indeterminate` | `boolean`        | `false` | Indeterminate state                           |
| `label`         | `label`         | `string`         | `""`    | Visible label                                 |
| `help-text`     | `helpText`      | `string`         | `""`    | Help text below the control                   |
| `error-message` | `errorMessage`  | `string`         | `""`    | Message used when invalid                     |
| `required`      | `required`      | `boolean`        | `false` | Marks the checkbox as required                |
| `disabled`      | `disabled`      | `boolean`        | `false` | Disables interaction                          |
| `invalid`       | `invalid`       | `boolean`        | `false` | Forces the invalid state                      |
| `aria-label`    | `ariaLabel`     | `string`         | `""`    | Accessible name when no visible label is used |

`label` and `help-text` accept a property and a slot. The slot wins when it has content.

### Events

| Event       | Detail                                | Description                            |
| ----------- | ------------------------------------- | -------------------------------------- |
| `lm-change` | `{ checked: boolean, value: string }` | Emitted when the checked state changes |

The event bubbles and is composed.

### Methods

| Method                       | Description                           |
| ---------------------------- | ------------------------------------- |
| `focus(options?)`            | Focuses the native checkbox           |
| `blur()`                     | Blurs the native checkbox             |
| `click()`                    | Activates the native checkbox         |
| `checkValidity()`            | Validates without revealing the error |
| `reportValidity()`           | Validates and reveals the message     |
| `setCustomValidity(message)` | Sets a custom error; empty clears it  |
| `form`                       | Associated form, or `null`            |
| `validationMessage`          | Current validation message            |

### Slots

| Slot        | Description                         |
| ----------- | ----------------------------------- |
| `label`     | Label content; wins over `label`    |
| `help-text` | Help content; wins over `help-text` |

### Parts

| Part        | Description              |
| ----------- | ------------------------ |
| `field`     | Control and help wrapper |
| `control`   | Checkbox and label row   |
| `input`     | Native checkbox          |
| `label`     | Visible label            |
| `required`  | Required indicator       |
| `help-text` | Help or error message    |

### CSS custom properties

| Property               | Description               |
| ---------------------- | ------------------------- |
| `--lm-checkbox-size`   | Checkbox width and height |
| `--lm-checkbox-bg`     | Unchecked background      |
| `--lm-checkbox-border` | Unchecked border color    |
| `--lm-checkbox-accent` | Checked background        |

## Forms

`<lm-checkbox>` is form-associated. When checked it submits `name=value`; when unchecked it submits nothing. `name` reflects to the attribute and the component implements `formResetCallback`, `formStateRestoreCallback` and `formDisabledCallback`.

Validation covers `required` and custom errors from `setCustomValidity()`. Invalid controls set `aria-invalid="true"` and expose the message with `aria-describedby`. Errors are announced through a persistent polite status region.

## Accessibility

- The visible label is a native `<label>` associated with the checkbox.
- Space toggles the checkbox; focus stays on the native input.
- Help text and errors are connected with `aria-describedby`.
- The required marker is decorative; the checkbox is programmatically required.
- Inline spacing follows RTL through logical properties, and the control fills
  its container without losing its touch target.
- `prefers-reduced-motion` disables transitions; forced-colors mode maps borders,
  checked/indeterminate state, focus and errors to `ButtonText`, `Highlight`,
  `HighlightText` and `Mark`.
- Required and custom validation messages are localized through `msg()`;
  checked, unchecked, indeterminate, disabled and invalid states are covered.

## Contract

- Public: attributes, properties, methods, `lm-change`, slots, parts and documented CSS properties.
- Private: shadow DOM structure, class names, ids and controllers.
- The Custom Elements Manifest is generated at `packages/components/custom-elements.json`.

## Related

- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
- [Form controls](../form-controls.md)
- [Input](./input.md)
