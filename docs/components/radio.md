# Radio

Status: **experimental**.

`<lm-radio>` is a single radio option. It is normally used inside
[`lm-radio-group`](./radio-group.md), which owns the shared name, value, roving
tabindex, validation and form submission. Used standalone it still renders an
accessible native radio input.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/radio';
```

## Examples

Inside a group:

```html
<lm-radio-group label="Plan" name="plan">
  <lm-radio value="free">Free</lm-radio>
  <lm-radio value="pro">Pro</lm-radio>
  <lm-radio value="team">Team</lm-radio>
</lm-radio-group>
```

Standalone with an explicit label and help state:

```html
<lm-radio name="contact" value="email" label="Email" checked></lm-radio>
```

Disabled and invalid:

```html
<lm-radio value="archived" label="Archived" disabled></lm-radio>
<lm-radio value="custom" label="Custom" invalid error-message="Pick a valid option"></lm-radio>
```

## API

### Attributes and properties

| Attribute       | Property       | Type             | Default | Description                     |
| --------------- | -------------- | ---------------- | ------- | ------------------------------- |
| `size`          | `size`         | `sm \| md \| lg` | `md`    | Radio size                      |
| `value`         | `value`        | `string`         | `""`    | Value submitted by the group    |
| `checked`       | `checked`      | `boolean`        | `false` | Selected state                  |
| `disabled`      | `disabled`     | `boolean`        | `false` | Disables the option             |
| `invalid`       | `invalid`      | `boolean`        | `false` | Shows the error state           |
| `label`         | `label`        | `string`         | `""`    | Visible label                   |
| `error-message` | `errorMessage` | `string`         | `""`    | Error text shown when invalid   |
| `aria-label`    | `ariaLabel`    | `string`         | `""`    | Accessible name without a label |

### Slots

| Slot    | Description                                  |
| ------- | -------------------------------------------- |
| default | Label content. Takes precedence over `label` |

### Parts

| Part        | Description               |
| ----------- | ------------------------- |
| `field`     | The field wrapper         |
| `control`   | The radio and label row   |
| `indicator` | The visual radio wrapper  |
| `dot`       | The selected inner dot    |
| `input`     | The native radio overlay  |
| `label`     | The visible label         |
| `help-text` | The help or error message |

### Events

| Event               | Detail      | Description                           |
| ------------------- | ----------- | ------------------------------------- |
| `lm-radio-select`   | `{ value }` | Emitted when the option is selected   |
| `lm-radio-deselect` | `{ value }` | Emitted when the option is deselected |

These events are used by `lm-radio-group`; applications normally listen to the
group's `lm-change` instead.

### CSS custom properties

| Property            | Description                   |
| ------------------- | ----------------------------- |
| `--lm-radio-size`   | Radio width and height        |
| `--lm-radio-gap`    | Gap between radio and label   |
| `--lm-radio-fg`     | Label color                   |
| `--lm-radio-bg`     | Unchecked background          |
| `--lm-radio-border` | Unchecked border color        |
| `--lm-radio-accent` | Selected border and dot color |

## Accessibility

- Renders a native `<input type="radio">`, so browser semantics and form
  behavior are preserved.
- `lm-radio-group` manages the roving tabindex and arrow-key navigation.
- `aria-invalid` and `aria-describedby` are wired when the option is invalid.
- The visible label is associated with the native input.
- Indicator and label use logical flex order, mirroring correctly in RTL; sizes
  `sm`/`md`/`lg` and unchecked, checked, disabled and invalid states are covered.
- Transitions are disabled under `prefers-reduced-motion`; forced-colors mode
  maps borders, selection, focus and errors to system colors (`ButtonText`,
  `Highlight`, `Mark`).
- The component has no built-in copy; labels and slotted text are provided by
  the application and the control adapts to its container width.

## Related

- [Radio group](./radio-group.md)
- [Form controls](../form-controls.md)
