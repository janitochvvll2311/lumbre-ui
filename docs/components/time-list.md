# Time list

Status: **experimental**.

`<lm-time-list>` is a presentational time selector rendered as one continuous
vertical strip of step slots. It owns the time grid, step filtering, min/max
bounds and keyboard navigation, but it does not render an input, popover or form
state. Pair it with [Time picker](./time-picker.md) for a form control.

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

Seconds:

```html
<lm-time-list
  value="09:30:15"
  precision="second"
  min="09:00:00"
  max="10:00:00"
  step="15"
></lm-time-list>
```

Bounded office hours:

```html
<lm-time-list value="09:30" min="08:00" max="17:30" step="30"></lm-time-list>
```

## API

### Attributes and properties

| Attribute     | Property     | Type                       | Default  | Description                                  |
| ------------- | ------------ | -------------------------- | -------- | -------------------------------------------- |
| `value`       | `value`      | `string`                   | `""`     | Selected local time (`HH:mm[:ss]`)           |
| `min`         | `min`        | `string`                   | `""`     | Minimum selectable time                      |
| `max`         | `max`        | `string`                   | `""`     | Maximum selectable time                      |
| `step`        | `step`       | `number`                   | `15`     | Increment: minutes, or seconds with `second` |
| `precision`   | `precision`  | `hour \| minute \| second` | `minute` | Value and label precision                    |
| `hour-format` | `hourFormat` | `auto \| 12 \| 24`         | `auto`   | Hour display format                          |
| `locale`      | `locale`     | `string`                   | active   | BCP 47 locale override                       |
| `label`       | `label`      | `string`                   | `""`     | Accessible name for the strip                |

### Events

| Event        | Detail              | Description                                      |
| ------------ | ------------------- | ------------------------------------------------ |
| `lm-change`  | `{ value: string }` | Emitted when the user chooses a different time   |
| `lm-confirm` | `{ value: string }` | Emitted when the user presses Enter on the strip |

### Methods

| Method          | Description                                     |
| --------------- | ----------------------------------------------- |
| `focus()`       | Focuses the strip and reveals the selected slot |
| `blur()`        | Blurs the strip                                 |
| `resolvedValue` | Canonical value for the precision and step      |

### Parts

| Part     | Description                   |
| -------- | ----------------------------- |
| `base`   | The list wrapper              |
| `strip`  | The vertical scroll container |
| `track`  | The focusable option track    |
| `window` | The rendered option window    |
| `option` | A time slot                   |

### CSS custom properties

| Property                     | Description                        |
| ---------------------------- | ---------------------------------- |
| `--lm-time-list-option-size` | Minimum slot height                |
| `--lm-time-list-max-block`   | Maximum strip height before scroll |

## Value handling

- Values use a local 24-hour clock. `precision="minute"` yields `HH:mm` and
  `precision="second"` yields `HH:mm:ss`.
- `step` is expressed in minutes for hour and minute precision, and in seconds
  for second precision. Hour precision rounds to whole hours.
- The strip only renders slots between `min` and `max` when either is set.
- Minutes snap down to the step grid on interaction.
- `hour-format="auto"` follows the locale; `12` shows labels such as `1 PM`.

## Keyboard and accessibility

- The strip is one vertical listbox with `aria-activedescendant`.
- Down moves to the next slot; Up moves back; PageUp and PageDown jump one hour;
  Home and End jump to the bounds.
- Enter confirms through `lm-confirm`.
- Slots outside `min`/`max` are not rendered; the strip keeps only bounded
  options visible.
- The fallback group/listbox label is localized through `msg()` (`Hora` in
  Spanish) and updates with the locale; an explicit `label` wins. Hour labels
  and the 12/24-hour format follow the active locale.
- The vertical strip uses logical properties, a stable scrollbar gutter and a
  bounded block size, staying inside narrow RTL/LTR viewports.
- Option transitions only run under `prefers-reduced-motion: no-preference`.
  Forced-colors mode maps option borders to `ButtonText` and the selected
  outline to `Highlight`.

## Contract

- Public: attributes, properties, methods, events, parts and documented CSS
  properties.
- Private: shadow DOM structure, class names and ids.
- The list emits the chosen value but never writes to a form.

## Related

- [Time picker](./time-picker.md)
- [Calendar](./calendar.md)
- [Scrollbar](./scrollbar.md)
- [Form controls](../form-controls.md)
- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
