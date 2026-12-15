# Input

Status: **experimental**.

`<lm-input>` is a single-line text field. It renders a native `<input>` in its shadow root, owns the visible label, help text and error message, and participates in forms through `ElementInternals`.

## Installation

```bash
bun add @lumbre-ui/components @lumbre-ui/core lit
```

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/input';
```

## Examples

```html
<lm-input label="Email" name="email" type="email" placeholder="you@example.com"></lm-input>

<lm-input label="Email" name="email" type="email" help-text="We never share your email."></lm-input>

<lm-input label="Company" name="company" required></lm-input>

<lm-input label="Email" name="email" invalid error-message="Use a company address."></lm-input>
```

## API

### Attributes and properties

| Attribute       | Property       | Type                                                          | Default | Description                                   |
| --------------- | -------------- | ------------------------------------------------------------- | ------- | --------------------------------------------- |
| `type`          | `type`         | `text \| email \| password \| search \| tel \| url \| number` | `text`  | Native input type                             |
| `size`          | `size`         | `sm \| md \| lg`                                              | `md`    | Control size                                  |
| `name`          | `name`         | `string`                                                      | `""`    | Form field name                               |
| `value`         | `value`        | `string`                                                      | `""`    | Current value                                 |
| `label`         | `label`        | `string`                                                      | `""`    | Visible label                                 |
| `help-text`     | `helpText`     | `string`                                                      | `""`    | Help text below the control                   |
| `error-message` | `errorMessage` | `string`                                                      | `""`    | Message used when invalid                     |
| `placeholder`   | `placeholder`  | `string`                                                      | `""`    | Native placeholder                            |
| `autocomplete`  | `autocomplete` | `string`                                                      | `""`    | Native autocomplete hint                      |
| `inputmode`     | `inputmode`    | `string`                                                      | `""`    | Native input mode hint                        |
| `pattern`       | `pattern`      | `string`                                                      | `""`    | Native validation pattern                     |
| `min`           | `min`          | `string`                                                      | `""`    | Minimum value for numeric types               |
| `max`           | `max`          | `string`                                                      | `""`    | Maximum value for numeric types               |
| `step`          | `step`         | `string`                                                      | `""`    | Step for numeric types                        |
| `minlength`     | `minlength`    | `number`                                                      | —       | Minimum length                                |
| `maxlength`     | `maxlength`    | `number`                                                      | —       | Maximum length                                |
| `required`      | `required`     | `boolean`                                                     | `false` | Marks the field as required                   |
| `disabled`      | `disabled`     | `boolean`                                                     | `false` | Disables interaction                          |
| `readonly`      | `readonly`     | `boolean`                                                     | `false` | Prevents editing                              |
| `invalid`       | `invalid`      | `boolean`                                                     | `false` | Forces the invalid state                      |
| `aria-label`    | `ariaLabel`    | `string`                                                      | `""`    | Accessible name when no visible label is used |

`label` and `help-text` accept a property and a slot. The slot wins when it has content.

### Events

| Event       | Detail              | Description                           |
| ----------- | ------------------- | ------------------------------------- |
| `lm-input`  | `{ value: string }` | Emitted on every user edit            |
| `lm-change` | `{ value: string }` | Emitted when the user commits a value |

Both events bubble and are composed.

### Methods

| Method                       | Description                                                  |
| ---------------------------- | ------------------------------------------------------------ |
| `focus(options?)`            | Focuses the native input                                     |
| `blur()`                     | Blurs the native input                                       |
| `select()`                   | Selects the input text                                       |
| `checkValidity()`            | Validates without reporting                                  |
| `reportValidity()`           | Validates and shows the message                              |
| `setCustomValidity(message)` | Sets a custom error; empty clears it                         |
| `markTouched()`              | Reveals validation errors after interaction                  |
| `isDisabled`                 | Effective disabled state, including a disabled fieldset/form |
| `form`                       | Associated form, or `null`                                   |
| `validationMessage`          | Current validation message                                   |

### Slots

| Slot        | Description                         |
| ----------- | ----------------------------------- |
| `label`     | Label content; wins over `label`    |
| `help-text` | Help content; wins over `help-text` |
| `prefix`    | Content before the input            |
| `suffix`    | Content after the input             |

### Parts

| Part        | Description                     |
| ----------- | ------------------------------- |
| `field`     | Label, control and help wrapper |
| `label`     | Visible label                   |
| `required`  | Required indicator              |
| `control`   | Visual input frame              |
| `input`     | Native input                    |
| `help-text` | Help or error message           |
| `prefix`    | Prefix slot wrapper             |
| `suffix`    | Suffix slot wrapper             |

### CSS custom properties

| Property            | Description        |
| ------------------- | ------------------ |
| `--lm-input-height` | Control height     |
| `--lm-input-bg`     | Control background |
| `--lm-input-fg`     | Text color         |
| `--lm-input-border` | Border color       |

## Forms

`<lm-input>` is form-associated. `name` reflects to the attribute so its value is submitted as `name=value`, and it implements `formResetCallback`, `formStateRestoreCallback` and `formDisabledCallback`.

Validation covers `required`, native type constraints (`min`, `max`, `step`), `pattern`, `minlength` and `maxlength`, plus custom errors from `setCustomValidity()`. Invalid controls set `aria-invalid="true"` and expose the message with `aria-describedby`. The error text is announced through a persistent polite status region without stealing focus, and the inline error also appears when a real form submit is blocked. `checkValidity()` validates without revealing the inline error; `reportValidity()` does reveal it.

## Accessibility

- The visible label is a native `<label>` associated with the internal input.
- Help text and errors are connected with `aria-describedby`.
- The required marker is decorative; the input is programmatically required.
- Focus is delegated to the native input, and the control shows a visible focus ring.
- The error message does not rely on color alone.
- Prefix and suffix slots use logical flex order and mirror in RTL; the control
  fills its container and stays usable on narrow viewports.
- `prefers-reduced-motion` disables border and focus transitions, and
  `forced-colors` uses `ButtonText`, `Highlight` and `Mark` system colors.
- Required and invalid messages are localized through `msg()`, and disabled,
  readonly, invalid and size states are covered.

## Contract

- Public: attributes, properties, methods, `lm-input`, `lm-change`, slots, parts and documented CSS properties.
- Private: shadow DOM structure, class names, ids and controllers.
- The Custom Elements Manifest is generated at `packages/components/custom-elements.json`.

## Related

- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
- [Form controls](../form-controls.md)
