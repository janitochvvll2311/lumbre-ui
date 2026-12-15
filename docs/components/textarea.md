# Textarea

Status: **experimental**.

`<lm-textarea>` is a multi-line text field. It renders a native `<textarea>` in its shadow root, owns the visible label, help text and error message, and participates in forms through `ElementInternals`.

## Installation

```bash
bun add @lumbre-ui/components @lumbre-ui/core lit
```

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/textarea';
```

## Examples

```html
<lm-textarea label="Notes" name="notes"></lm-textarea>

<lm-textarea label="Notes" name="notes" rows="5" help-text="Markdown is supported."></lm-textarea>

<lm-textarea label="Notes" name="notes" required></lm-textarea>

<lm-textarea
  label="Notes"
  name="notes"
  invalid
  error-message="Add at least one line."
></lm-textarea>
```

Initial content can be provided as text or through the `value` attribute:

```html
<lm-textarea label="Notes" name="notes">Initial note</lm-textarea>
```

## API

### Attributes and properties

| Attribute       | Property       | Type                                     | Default    | Description                                   |
| --------------- | -------------- | ---------------------------------------- | ---------- | --------------------------------------------- |
| `size`          | `size`         | `sm \| md \| lg`                         | `md`       | Control size                                  |
| `resize`        | `resize`       | `none \| vertical \| horizontal \| both` | `vertical` | Native resize behavior                        |
| `name`          | `name`         | `string`                                 | `""`       | Form field name                               |
| `value`         | `value`        | `string`                                 | `""`       | Current value                                 |
| `label`         | `label`        | `string`                                 | `""`       | Visible label                                 |
| `help-text`     | `helpText`     | `string`                                 | `""`       | Help text below the control                   |
| `error-message` | `errorMessage` | `string`                                 | `""`       | Message used when invalid                     |
| `placeholder`   | `placeholder`  | `string`                                 | `""`       | Native placeholder                            |
| `autocomplete`  | `autocomplete` | `string`                                 | `""`       | Native autocomplete hint                      |
| `rows`          | `rows`         | `number`                                 | `3`        | Visible rows                                  |
| `minlength`     | `minlength`    | `number`                                 | —          | Minimum length                                |
| `maxlength`     | `maxlength`    | `number`                                 | —          | Maximum length                                |
| `required`      | `required`     | `boolean`                                | `false`    | Marks the field as required                   |
| `disabled`      | `disabled`     | `boolean`                                | `false`    | Disables interaction                          |
| `readonly`      | `readonly`     | `boolean`                                | `false`    | Prevents editing                              |
| `invalid`       | `invalid`      | `boolean`                                | `false`    | Forces the invalid state                      |
| `aria-label`    | `ariaLabel`    | `string`                                 | `""`       | Accessible name when no visible label is used |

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
| `focus(options?)`            | Focuses the native textarea                                  |
| `blur()`                     | Blurs the native textarea                                    |
| `select()`                   | Selects the textarea text                                    |
| `checkValidity()`            | Validates without revealing the inline error                 |
| `reportValidity()`           | Validates and reveals the message                            |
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

### Parts

| Part        | Description                     |
| ----------- | ------------------------------- |
| `field`     | Label, control and help wrapper |
| `label`     | Visible label                   |
| `required`  | Required indicator              |
| `control`   | Visual textarea frame           |
| `textarea`  | Native textarea                 |
| `help-text` | Help or error message           |

### CSS custom properties

| Property                   | Description            |
| -------------------------- | ---------------------- |
| `--lm-textarea-min-height` | Minimum control height |
| `--lm-textarea-bg`         | Control background     |
| `--lm-textarea-fg`         | Text color             |
| `--lm-textarea-border`     | Border color           |

## Forms

`<lm-textarea>` is form-associated. `name` reflects to the attribute so its value is submitted as `name=value`, and it implements `formResetCallback`, `formStateRestoreCallback` and `formDisabledCallback`.

Validation covers `required`, `minlength` and `maxlength`, plus custom errors from `setCustomValidity()`. Invalid controls set `aria-invalid="true"` and expose the message with `aria-describedby`. The error text is announced through a persistent polite status region without stealing focus, and the inline error appears when a real form submit is blocked.

## Accessibility

- The visible label is a native `<label>` associated with the internal textarea.
- Help text and errors are connected with `aria-describedby`.
- The required marker is decorative; the textarea is programmatically required.
- Focus is delegated to the native textarea, and the control shows a visible focus ring.
- The error message does not rely on color alone.
- The control uses logical properties and fills its container, keeping native
  resize and text flow usable in RTL and on narrow viewports.
- `prefers-reduced-motion` disables border and focus transitions, and
  `forced-colors` uses `ButtonText`, `Highlight` and `Mark` system colors.
- Required and invalid messages are localized through `msg()`, and disabled,
  readonly, invalid, resize and size states are covered.

## Contract

- Public: attributes, properties, methods, `lm-input`, `lm-change`, slots, parts and documented CSS properties.
- Private: shadow DOM structure, class names, ids and controllers.
- The Custom Elements Manifest is generated at `packages/components/custom-elements.json`.

## Related

- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
- [Form controls](../form-controls.md)
- [Input](./input.md)
