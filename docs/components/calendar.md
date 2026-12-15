# Calendar

Status: **experimental**.

`<lm-calendar>` is a standalone, localized month grid with a focusable date
grid. It owns month navigation, min/max bounds, weekday ordering and roving
keyboard focus, and emits the chosen date as a strict ISO string. It renders no
input or overlay; use [Date picker](./date-picker.md) when you need a form
control.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/calendar';
```

## Examples

Standalone calendar:

```html
<lm-calendar label="Availability" value="2026-12-09"></lm-calendar>
```

Localized to Spanish, starting on Monday and bounded to a range:

```html
<lm-calendar
  label="Fechas disponibles"
  locale="es-ES"
  first-day-of-week="1"
  min="2026-12-01"
  max="2027-01-31"
  value="2026-12-09"
></lm-calendar>
```

Listen for the chosen date:

```ts
document.querySelector('lm-calendar')?.addEventListener('lm-change', (event) => {
  console.log(event.detail.value); // "2026-12-15"
});
```

Highlight a range. When `range-end` is empty, hovering previews the period from
`range-start`:

```html
<lm-calendar label="Billing period" range-start="2026-12-01" range-end="2026-12-15"></lm-calendar>
```

## API

### Attributes and properties

| Attribute           | Property         | Type     | Default      | Description                                              |
| ------------------- | ---------------- | -------- | ------------ | -------------------------------------------------------- |
| `value`             | `value`          | `string` | `""`         | Selected ISO date (`YYYY-MM-DD`)                         |
| `month`             | `month`          | `string` | `""`         | Visible month (`YYYY-MM`); derived from `value` or today |
| `min`               | `min`            | `string` | `""`         | Minimum selectable ISO date                              |
| `max`               | `max`            | `string` | `""`         | Maximum selectable ISO date                              |
| `range-start`       | `rangeStart`     | `string` | `""`         | Start of a highlighted range                             |
| `range-end`         | `rangeEnd`       | `string` | `""`         | End of a range; hovering previews when empty             |
| `locale`            | `locale`         | `string` | `""`         | BCP 47 locale override                                   |
| `first-day-of-week` | `firstDayOfWeek` | `number` | locale       | First weekday: `0` Sunday … `6` Saturday                 |
| `label`             | `label`          | `string` | `"Calendar"` | Accessible name for the date grid                        |

### Events

| Event       | Detail              | Description                         |
| ----------- | ------------------- | ----------------------------------- |
| `lm-change` | `{ value: string }` | Emitted when the user chooses a day |

### Methods

| Method            | Description                                          |
| ----------------- | ---------------------------------------------------- |
| `focus(options?)` | Focuses the selected (or first available) day        |
| `resolvedLocale`  | Active locale used for month, weekday and day labels |

### Parts

| Part         | Description                     |
| ------------ | ------------------------------- |
| `base`       | The calendar wrapper            |
| `header`     | The month header                |
| `nav-button` | Previous and next month buttons |
| `month`      | The visible month label         |
| `weekdays`   | The weekday header row          |
| `weekday`    | A weekday header cell           |
| `weeks`      | The week rows wrapper           |
| `week`       | A week row                      |
| `day`        | A day button                    |

### CSS custom properties

| Property                    | Description                     |
| --------------------------- | ------------------------------- |
| `--lm-calendar-day-size`    | Minimum size of a day cell      |
| `--lm-calendar-gap`         | Horizontal gap between weekdays |
| `--lm-calendar-row-gap`     | Vertical gap between week rows  |
| `--lm-calendar-bg`          | Calendar background             |
| `--lm-calendar-fg`          | Calendar text color             |
| `--lm-calendar-muted`       | Outside-month and disabled text |
| `--lm-calendar-selected-bg` | Selected day background         |
| `--lm-calendar-selected-fg` | Selected day text               |
| `--lm-calendar-range-bg`    | In-range day background         |
| `--lm-calendar-range-fg`    | In-range day text               |
| `--lm-calendar-today-color` | Today marker color              |

## Keyboard and accessibility

- The grid uses `role="grid"`, `role="row"`, `role="columnheader"` and
  `role="gridcell"`; each day has a full localized accessible name.
- Arrow keys move by day or week; Home and End move to the week edges;
  Page Up/Down change month and Shift + Page Up/Down change year.
- Only the focused day is in the tab order; the selected day exposes
  `aria-selected="true"` and today exposes `aria-current="date"`.
- Days outside `min`/`max` remain reachable by keyboard but are marked
  `aria-disabled="true"` and cannot be selected.
- The first weekday follows `Intl.Locale.weekInfo`, with Sunday as the fallback.
- Previous/next month labels and the fallback grid label are localized through
  `msg()` (`Mes anterior`, `Mes siguiente`, `Calendario` in Spanish) and update
  when the locale changes; month, weekday and full day names follow the active
  locale.
- Header and range bands use logical properties; navigation chevrons mirror in
  RTL and Left/Right arrow keys follow the visual direction of the grid.
- The calendar has no animations or transitions, so reduced motion needs no
  override. Forced-colors mode maps selected endpoints to
  `Highlight`/`HighlightText`, today cells to `CanvasText` borders, disabled
  days to `GrayText` and navigation buttons to `ButtonText`.

## Contract

- Public: attributes, properties, methods, events, parts and documented CSS
  custom properties.
- Private: shadow DOM structure, class names, ids and date utilities.
- The calendar is the presentational child of [Date picker](./date-picker.md).

## Related

- [Date picker](./date-picker.md)
- [Format date](./format-date.md)
- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
