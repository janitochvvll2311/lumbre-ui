# Option

Status: **experimental**.

`<lm-option>` is a rich option for `lm-select` and other listbox components. It accepts arbitrary content and adds optional semantic slots for the common media + label + description layout.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/option';
import '@lumbre-ui/components/select';
```

## Examples

Contact selector:

```html
<lm-select label="Contact" name="contact">
  <lm-option value="ada" label="Ada Lovelace">
    <img slot="media" src="/ada.jpg" alt="" />
    <span slot="label">Ada Lovelace</span>
    <span slot="description">ada@example.com</span>
  </lm-option>
  <lm-option value="alan" label="Alan Turing">
    <img slot="media" src="/alan.jpg" alt="" />
    <span slot="label">Alan Turing</span>
    <span slot="description">alan@example.com</span>
  </lm-option>
</lm-select>
```

Arbitrary content is also valid:

```html
<lm-option value="report" label="Quarterly report">
  <strong>Quarterly report</strong>
  <span>Updated today</span>
</lm-option>
```

## API

### Attributes and properties

| Attribute  | Property   | Type      | Default | Description                                 |
| ---------- | ---------- | --------- | ------- | ------------------------------------------- |
| `value`    | `value`    | `string`  | `""`    | Value submitted or identified by the option |
| `label`    | `label`    | `string`  | `""`    | Accessible name and typeahead text          |
| `disabled` | `disabled` | `boolean` | `false` | Disables the option                         |
| `selected` | `selected` | `boolean` | `false` | Selected state, managed by the parent       |

If `label` is empty, the option uses its text content and falls back to `value`.

### Slots

| Slot          | Description                          |
| ------------- | ------------------------------------ |
| default       | Arbitrary content                    |
| `media`       | Avatar, icon or other visual content |
| `label`       | Primary text                         |
| `description` | Secondary text                       |

### Parts

| Part      | Description                   |
| --------- | ----------------------------- |
| `base`    | The item row                  |
| `media`   | The media wrapper             |
| `content` | The label and description box |

### CSS custom properties

| Property                        | Description                              |
| ------------------------------- | ---------------------------------------- |
| `--lm-option-min-block`         | Minimum row height, `2.25rem` by default |
| `--lm-option-gap`               | Space between media and content          |
| `--lm-option-label-color`       | Primary text color                       |
| `--lm-option-description-color` | Secondary text color                     |

## Accessibility

- Set `label` whenever the visible content does not provide a clear accessible name.
- Decorative images inside `media` should use `alt=""`.
- Avoid interactive controls inside an option; the option itself is the interactive target.
- The parent listbox or menu owns the ARIA role and selected/checked state.
- Media and content use logical flex order, mirroring in RTL, and labels truncate
  with ellipsis instead of overflowing narrow containers.
- Forced-colors mode keeps description text readable with `CanvasText`, while
  selected, active and disabled states remain distinguishable through system
  colors and opacity.
- The row has no animations or transitions, so reduced motion needs no override,
  and it contains no built-in copy: labels and slots are supplied by the host or
  application.

## Related

- [Select](./select.md)
- [Form controls](../form-controls.md)
