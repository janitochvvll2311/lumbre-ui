# Time list

Status: **experimental**.

`<lm-time-list>` is a presentational time selector built from hour, minute and
second columns. It owns the time grid, step filtering, min/max bounds and
keyboard navigation, but it does not render an input, popover or form state.
Pair it with [Time picker](./time-picker.md) for a form control.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/time-list';
```

## Examples

Minute precision with 15-minute steps:

```html
<lm-time-list value="09:30" step="15"></lm-time-list>
```

Hour precision:

```html
<lm-time-list value="09:00" precision="hour"></lm-time-list>
```

Seconds and a bounded range:

```html
<lm-time-list value="09:30:00" precision="second" min="08:00" max="17:00"></lm-time-list>
```

## API

### Attributes and properties

| Attribute     | Property     | Type                       | Default  | Description                            |
| ------------- | ------------ | -------------------------- | -------- | -------------------------------------- |
| `value`       | `value`      | `string`                   | `""`     | Selected local time (`HH:mm[:ss]`)     |
| `min`         | `min`        | `string`                   | `""`     | Minimum selectable time                |
| `max`         | `max`        | `string`                   | `""`     | Maximum selectable time                |
| `step`        | `step`       | `number`                   | `15`     | Minute increment for the minute column |
| `precision`   | `precision`  | `hour \| minute \| second` | `minute` | Visible columns                        |
| `hour-format` | `hourFormat` | `auto \| 12 \| 24`         | `auto`   | Hour label format                      |
| `locale`      | `locale`     | `string`                   | active   | BCP 47 locale override                 |
| `label`       | `label`      | `string`                   | `""`     | Accessible name for the column group   |

### Events

| Event        | Detail              | Description                                     |
| ------------ | ------------------- | ----------------------------------------------- |
| `lm-change`  | `{ value: string }` | Emitted when the user chooses a different time  |
| `lm-confirm` | `{ value: string }` | Emitted when the user presses Enter on a column |

### Methods

| Method          | Description                                |
| --------------- | ------------------------------------------ |
| `focus()`       | Focuses the active column                  |
| `blur()`        | Blurs the active column                    |
| `resolvedValue` | Canonical value for the precision and step |

### Parts

| Part      | Description          |
| --------- | -------------------- |
| `base`    | The list wrapper     |
| `columns` | The column container |
| `column`  | A time column        |
| `option`  | A time option        |

### CSS custom properties

| Property                     | Description                            |
| ---------------------------- | -------------------------------------- |
| `--lm-time-list-option-size` | Minimum option height                  |
| `--lm-time-list-column-size` | Column width                           |
| `--lm-time-list-max-block`   | Maximum column height before scrolling |

## Value handling

- Values use a local 24-hour clock. `precision="minute"` yields `HH:mm` and
  `precision="second"` yields `HH:mm:ss`.
- Minutes snap down to the nearest `step`; seconds are preserved only for
  second precision.
- Options that would fall outside `min` or `max` are disabled.
- `hour-format="auto"` follows the locale; `12` shows localized hour labels
  such as `1 PM`.

## Keyboard and accessibility

- Each column is a listbox with a localized label and `aria-activedescendant`.
- Up and Down move the selection inside a column; Left and Right move between
  columns; Home and End jump to the first or last enabled option.
- Enter confirms and Space keeps the current selection.
- Disabled options use `aria-disabled` and are skipped by keyboard movement.

## Contract

- Public: attributes, properties, methods, events, parts and documented CSS
  properties.
- Private: shadow DOM structure, class names and ids.
- The list emits the chosen value but never writes to a form.

## Related

- [Time picker](./time-picker.md)
- [Calendar](./calendar.md)
- [Form controls](../form-controls.md)
- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
