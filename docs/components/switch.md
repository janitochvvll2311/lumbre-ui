# Switch

Status: **experimental**.

`<lm-switch>` is a boolean control for immediate settings. It renders a native checkbox with `role="switch"`, owns the visible label and help text, and participates in forms through `ElementInternals`.

## Installation

```bash
bun add @lumbre-ui/components @lumbre-ui/core lit
```

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/switch';
```

## Examples

```html
<lm-switch label="Notifications" name="notifications"></lm-switch>

<lm-switch
  label="Notifications"
  name="notifications"
  help-text="You can change this later."
></lm-switch>

<lm-switch label="Enable notifications" name="notifications" required></lm-switch>

<lm-switch
  label="Enable notifications"
  name="notifications"
  invalid
  error-message="Enable notifications to continue."
></lm-switch>
```

## API

### Attributes and properties

| Attribute       | Property       | Type             | Default | Description                                   |
| --------------- | -------------- | ---------------- | ------- | --------------------------------------------- |
| `size`          | `size`         | `sm \| md \| lg` | `md`    | Control size                                  |
| `name`          | `name`         | `string`         | `""`    | Form field name                               |
| `value`         | `value`        | `string`         | `"on"`  | Value submitted when checked                  |
| `checked`       | `checked`      | `boolean`        | `false` | Checked state                                 |
| `label`         | `label`        | `string`         | `""`    | Visible label                                 |
| `help-text`     | `helpText`     | `string`         | `""`    | Help text below the control                   |
| `error-message` | `errorMessage` | `string`         | `""`    | Message used when invalid                     |
| `required`      | `required`     | `boolean`        | `false` | Marks the switch as required                  |
| `disabled`      | `disabled`     | `boolean`        | `false` | Disables interaction                          |
| `invalid`       | `invalid`      | `boolean`        | `false` | Forces the invalid state                      |
| `aria-label`    | `ariaLabel`    | `string`         | `""`    | Accessible name when no visible label is used |

`label` and `help-text` accept a property and a slot. The slot wins when it has content.

### Events

| Event       | Detail                                | Description                            |
| ----------- | ------------------------------------- | -------------------------------------- |
| `lm-change` | `{ checked: boolean, value: string }` | Emitted when the checked state changes |

The event bubbles and is composed.

### Methods

| Method                       | Description                           |
| ---------------------------- | ------------------------------------- |
| `focus(options?)`            | Focuses the native switch             |
| `blur()`                     | Blurs the native switch               |
| `click()`                    | Activates the native switch           |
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

| Part        | Description                           |
| ----------- | ------------------------------------- |
| `field`     | Control and help wrapper              |
| `control`   | Switch and label row                  |
| `input`     | Native checkbox with switch semantics |
| `label`     | Visible label                         |
| `required`  | Required indicator                    |
| `help-text` | Help or error message                 |

### CSS custom properties

| Property             | Description           |
| -------------------- | --------------------- |
| `--lm-switch-width`  | Track width           |
| `--lm-switch-height` | Track height          |
| `--lm-switch-off`    | Unchecked track color |
| `--lm-switch-on`     | Checked track color   |

## Forms

`<lm-switch>` is form-associated. When checked it submits `name=value`; when unchecked it submits nothing. `name` reflects to the attribute and the component implements `formResetCallback`, `formStateRestoreCallback` and `formDisabledCallback`.

Validation covers `required` and custom errors from `setCustomValidity()`. Invalid controls set `aria-invalid="true"` and expose the message with `aria-describedby`. Errors are announced through a persistent polite status region.

## Accessibility

- Renders a native checkbox with `role="switch"`, so Space toggles it and screen readers announce the on/off state.
- The visible label is a native `<label>` associated with the control.
- Help text and errors are connected with `aria-describedby`.
- The required marker is decorative; the switch is programmatically required.
- Thumb travel and label spacing use logical properties, so the switch mirrors in
  RTL, while the control fills its container on narrow viewports.
- `prefers-reduced-motion` disables track and thumb transitions;
  forced-colors mode maps track, thumb, focus and errors to `ButtonText`,
  `Highlight`, `HighlightText` and `Mark`.
- Required and custom validation messages are localized through `msg()`;
  checked, unchecked, disabled and invalid states are covered.

## Contract

- Public: attributes, properties, methods, `lm-change`, slots, parts and documented CSS properties.
- Private: shadow DOM structure, class names, ids and controllers.
- The Custom Elements Manifest is generated at `packages/components/custom-elements.json`.

## Related

- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
- [Form controls](../form-controls.md)
- [Checkbox](./checkbox.md)
