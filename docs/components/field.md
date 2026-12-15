# Field

Status: **experimental**.

`<lm-field>` adds a label, help text and validation message to a native or custom
control. It does not own a value or participate in forms; use the form controls
built on `LumbreFormControl` when you need a self-contained control.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/field';
```

## Examples

Native input:

```html
<lm-field label="Email" help-text="We never share it." required>
  <input type="email" name="email" />
</lm-field>
```

Invalid state:

```html
<lm-field label="Name" invalid error-message="Name is required">
  <input type="text" name="name" />
</lm-field>
```

Inline label:

```html
<lm-field label="Subscribe" inline>
  <input type="checkbox" />
</lm-field>
```

Custom control:

```html
<lm-field label="Rating">
  <div role="slider" tabindex="0" aria-valuenow="3">3 / 5</div>
</lm-field>
```

## API

### Attributes and properties

| Attribute       | Property       | Type      | Default | Description                         |
| --------------- | -------------- | --------- | ------- | ----------------------------------- |
| `label`         | `label`        | `string`  | `""`    | Visible label                       |
| `help-text`     | `helpText`     | `string`  | `""`    | Help text shown below the control   |
| `error-message` | `errorMessage` | `string`  | `""`    | Error text shown when invalid       |
| `required`      | `required`     | `boolean` | `false` | Marks the field as required         |
| `invalid`       | `invalid`      | `boolean` | `false` | Shows the invalid state             |
| `inline`        | `inline`       | `boolean` | `false` | Places the label beside the control |
| `for`           | `htmlFor`      | `string`  | `""`    | Explicit id of the slotted control  |

### Slots

| Slot        | Description             |
| ----------- | ----------------------- |
| default     | The control             |
| `label`     | Replaces the label text |
| `help-text` | Replaces the help text  |

### Parts

| Part        | Description               |
| ----------- | ------------------------- |
| `field`     | The field wrapper         |
| `label`     | The label                 |
| `required`  | The required marker       |
| `control`   | The inline control row    |
| `help-text` | The help or error message |

### CSS custom properties

| Property                 | Description              |
| ------------------------ | ------------------------ |
| `--lm-field-gap`         | Space between field rows |
| `--lm-field-label-color` | Label color              |
| `--lm-field-help-color`  | Help text color          |

## Behavior

- The first slotted element becomes the control.
- If the control has no `id`, the field assigns one.
- The label's `for` points to that id.
- The visible label text is exposed as `aria-label` on the slotted control,
  because a label inside a shadow root cannot associate across the shadow
  boundary. Custom controls receive the same accessible name.
- Clicking the label focuses the control, or toggles it when it is a checkbox
  or radio input.
- `aria-describedby`, `aria-invalid` and `aria-required` are kept in sync.
- Blur and `invalid` events mark the field as touched.
- The field does not submit, reset or validate the slotted control.

## Accessibility

- Renders a real `<label>` and help/error text with generated ids.
- Error text is announced through a live region.
- Works with native controls and custom controls that support ARIA attributes.
- Uses logical inline properties so labels, controls and messages follow RTL and
  LTR; the field fills its container and the inline row stays usable on narrow
  viewports.
- Forced-colors mode maps required and error markers to the system `Mark` color.
  There are no transitions or animations, so reduced motion needs no override.
- The component has no built-in translatable copy: label, help and error text
  come from the application, and the required marker is decorative.

## Related

- [Form controls](../form-controls.md)
- [Input](./input.md)
- [Select](./select.md)
