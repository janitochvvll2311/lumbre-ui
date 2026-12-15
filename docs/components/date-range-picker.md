# Date range picker

Status: **experimental**.

`<lm-date-range-picker>` is a form-associated period picker. The trigger shows
the selected period in the active locale and opens an [Calendar](./calendar.md)
in an anchored popover or a bottom sheet. The first day selects the start, the
second selects the end and closes the overlay; choosing an earlier day swaps
the endpoints.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/date-range-picker';
```

## Examples

Basic range:

```html
<lm-date-range-picker
  label="Reporting period"
  name="period"
  start="2026-12-01"
  end="2026-12-15"
></lm-date-range-picker>
```

Bounded range with help text:

```html
<lm-date-range-picker
  label="Billing period"
  name="billing"
  min="2026-01-01"
  max="2026-12-31"
  placeholder="Choose a period"
  help-text="Billing runs once a month."
></lm-date-range-picker>
```

Required and invalid:

```html
<lm-date-range-picker label="Period" name="period" required></lm-date-range-picker>

<lm-date-range-picker
  label="Period"
  name="period"
  invalid
  error-message="Choose a valid range."
></lm-date-range-picker>
```

Custom form names:

```html
<lm-date-range-picker
  label="Period"
  name="period"
  start-name="from"
  end-name="to"
></lm-date-range-picker>
```

The default form names are `${name}-start` and `${name}-end`.

## API

### Attributes and properties

| Attribute           | Property         | Type                       | Default | Description                                          |
| ------------------- | ---------------- | -------------------------- | ------- | ---------------------------------------------------- |
| `size`              | `size`           | `sm \| md \| lg`           | `md`    | Control size                                         |
| `presentation`      | `presentation`   | `auto \| popover \| sheet` | `auto`  | Presentation request                                 |
| `confirmation`      | `confirmation`   | `auto \| always \| never`  | `auto`  | Confirmation policy                                  |
| `name`              | `name`           | `string`                   | `""`    | Base form field name                                 |
| `start`             | `start`          | `string`                   | `""`    | Range start as an ISO date                           |
| `end`               | `end`            | `string`                   | `""`    | Range end as an ISO date                             |
| `start-name`        | `startName`      | `string`                   | `""`    | Form name for the start; defaults to `${name}-start` |
| `end-name`          | `endName`        | `string`                   | `""`    | Form name for the end; defaults to `${name}-end`     |
| `label`             | `label`          | `string`                   | `""`    | Visible label                                        |
| `help-text`         | `helpText`       | `string`                   | `""`    | Help text below the trigger                          |
| `error-message`     | `errorMessage`   | `string`                   | `""`    | Message used when invalid                            |
| `placeholder`       | `placeholder`    | `string`                   | `""`    | Text when no range is selected                       |
| `min`               | `min`            | `string`                   | `""`    | Minimum selectable ISO date                          |
| `max`               | `max`            | `string`                   | `""`    | Maximum selectable ISO date                          |
| `locale`            | `locale`         | `string`                   | `""`    | BCP 47 locale override                               |
| `first-day-of-week` | `firstDayOfWeek` | `number`                   | locale  | First weekday: `0` Sunday … `6` Saturday             |
| `required`          | `required`       | `boolean`                  | `false` | Requires both endpoints                              |
| `disabled`          | `disabled`       | `boolean`                  | `false` | Disables interaction                                 |
| `invalid`           | `invalid`        | `boolean`                  | `false` | Forces the invalid state                             |
| `open`              | `open`           | `boolean`                  | `false` | Whether the calendar is open                         |
| `aria-label`        | `ariaLabel`      | `string`                   | `""`    | Accessible name when no visible label is used        |

`value` mirrors the serialized range (`start/end`) and is empty unless both
endpoints are present.

### Events

| Event       | Detail                                   | Description                          |
| ----------- | ---------------------------------------- | ------------------------------------ |
| `lm-change` | `{ start: string, end: string }`         | Emitted when a complete range is set |
| `lm-open`   | `{ presentation: 'popover' \| 'sheet' }` | Emitted when the calendar opens      |
| `lm-close`  | `{ presentation: 'popover' \| 'sheet' }` | Emitted when the calendar closes     |

### Methods

| Method                       | Description                                                  |
| ---------------------------- | ------------------------------------------------------------ |
| `focus(options?)`            | Focuses the trigger                                          |
| `blur()`                     | Blurs the trigger                                            |
| `click()`                    | Activates the trigger                                        |
| `checkValidity()`            | Validates without revealing the error                        |
| `reportValidity()`           | Validates and reveals the message                            |
| `setCustomValidity(message)` | Sets a custom error; empty clears it                         |
| `markTouched()`              | Reveals validation errors after interaction                  |
| `isDisabled`                 | Effective disabled state, including a disabled fieldset/form |
| `form`                       | Associated form, or `null`                                   |
| `validationMessage`          | Current validation message                                   |
| `resolvedPresentation`       | Effective `popover` or `sheet`                               |

### Slots

| Slot        | Description                         |
| ----------- | ----------------------------------- |
| `label`     | Label content; wins over `label`    |
| `help-text` | Help content; wins over `help-text` |

### Parts

| Part           | Description                     |
| -------------- | ------------------------------- |
| `field`        | Label, trigger and help wrapper |
| `label`        | Visible label                   |
| `required`     | Required indicator              |
| `trigger`      | Trigger button                  |
| `icon`         | Calendar icon                   |
| `value`        | Selected range or placeholder   |
| `help-text`    | Help or error message           |
| `surface`      | Floating surface                |
| `popover`      | Anchored popover panel          |
| `backdrop`     | Sheet backdrop                  |
| `sheet`        | Sheet panel                     |
| `sheet-header` | Sheet title and close row       |
| `sheet-title`  | Sheet title                     |
| `close`        | Sheet close button              |
| `calendar`     | The calendar element            |
| `footer`       | Cancel/Done row when confirming |
| `cancel`       | Restores the previous range     |
| `done`         | Commits the draft range         |

All pickers follow the shared [confirmation rule](../form-controls.md#picker-confirmation).
`auto` requires Cancel/Done on sheets; `always` forces it and `never` disables it.
`requiresConfirmation` exposes the effective decision.

### CSS custom properties

| Property                  | Description        |
| ------------------------- | ------------------ |
| `--lm-date-picker-height` | Trigger height     |
| `--lm-date-picker-bg`     | Trigger background |
| `--lm-date-picker-fg`     | Text color         |
| `--lm-date-picker-border` | Border color       |

## Forms

`<lm-date-range-picker>` submits two entries through `FormData`:
`${name}-start` and `${name}-end`, or the explicit `start-name`/`end-name`.
Partial ranges are not submitted. It implements `formResetCallback`,
`formStateRestoreCallback` and `formDisabledCallback`.

Validation covers `required` (both endpoints), `min` on the start, `max` on the
end and custom errors. Invalid controls set `aria-invalid="true"` and expose the
message with `aria-describedby`.

## Keyboard and accessibility

- Enter, Space or Arrow Down opens the calendar; Escape cancels the draft and
  returns focus to the trigger.
- The first selection keeps the overlay open and previews the period on hover;
  the second selection commits the range and closes.
- The trigger uses `aria-haspopup="dialog"` with `aria-expanded` and
  `aria-controls`.
- The grid keyboard model is documented in [Calendar](./calendar.md).
- `presentation="auto"` uses a sheet on mobile and a popover otherwise.
- The sheet traps focus, locks document scroll, closes with Escape, the backdrop
  or the close button and restores focus.
- Sheet title, close label, placeholder and validation errors are localized
  through `msg()` (`Elegir rango de fechas`, `Cerrar`, `Elige un rango de
fechas`, etc. in Spanish) and update when the locale changes; displayed dates
  and the nested calendar follow the active locale.
- It reuses the shared date-picker styles: logical properties, safe-area
  padding and bounded sheet/popover widths keep it inside mobile/RTL viewports,
  and the calendar mirrors its navigation chevrons.
- Trigger/chevron transitions are disabled under
  `prefers-reduced-motion: reduce`, while the floating surface only transitions
  under `prefers-reduced-motion: no-preference`.
- Forced-colors mode maps trigger/close borders to `ButtonText`, error/required
  text to `Mark`, the floating surface border to `CanvasText` and focus to
  `Highlight`. A disabled trigger dims and cannot open the calendar.

## Contract

- Public: attributes, properties, methods, events, slots, parts and documented
  CSS properties.
- Private: draft selection, shadow DOM structure, class names, ids and
  controllers.
- The visible dates follow the active locale; form values never do.

## Related

- [Date picker](./date-picker.md)
- [Calendar](./calendar.md)
- [Form controls](../form-controls.md)
- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
