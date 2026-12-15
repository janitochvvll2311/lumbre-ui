# Date picker

Status: **experimental**.

`<lm-date-picker>` is a form-associated date control. The trigger shows the
selected date in the active locale and opens an [Calendar](./calendar.md) in an
anchored popover or a bottom sheet. The submitted value is always the ISO date
(`YYYY-MM-DD`).

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/date-picker';
```

## Examples

Basic picker:

```html
<lm-date-picker label="Start date" name="start" value="2026-12-09"></lm-date-picker>
```

Placeholder, help text and a range:

```html
<lm-date-picker
  label="Deadline"
  name="deadline"
  min="2026-12-01"
  max="2027-01-31"
  placeholder="Choose a deadline"
  help-text="Reports must be submitted before this date."
></lm-date-picker>
```

Required and invalid:

```html
<lm-date-picker label="Start date" name="start" required></lm-date-picker>

<lm-date-picker
  label="Start date"
  name="start"
  invalid
  error-message="Choose a valid date."
></lm-date-picker>
```

Force a presentation:

```html
<lm-date-picker label="Start date" presentation="sheet"></lm-date-picker>
```

Use the calendar without the form control:

```html
<lm-calendar label="Availability" value="2026-12-09"></lm-calendar>
```

## API

### Attributes and properties

| Attribute           | Property         | Type                       | Default | Description                                      |
| ------------------- | ---------------- | -------------------------- | ------- | ------------------------------------------------ |
| `size`              | `size`           | `sm \| md \| lg`           | `md`    | Control size                                     |
| `presentation`      | `presentation`   | `auto \| popover \| sheet` | `auto`  | Presentation request                             |
| `confirmation`      | `confirmation`   | `auto \| always \| never`  | `auto`  | Confirmation policy                              |
| `name`              | `name`           | `string`                   | `""`    | Form field name                                  |
| `value`             | `value`          | `string`                   | `""`    | Selected ISO date (`YYYY-MM-DD`)                 |
| `label`             | `label`          | `string`                   | `""`    | Visible label                                    |
| `help-text`         | `helpText`       | `string`                   | `""`    | Help text below the trigger                      |
| `error-message`     | `errorMessage`   | `string`                   | `""`    | Message used when invalid                        |
| `placeholder`       | `placeholder`    | `string`                   | `""`    | Text when no date is selected                    |
| `min`               | `min`            | `string`                   | `""`    | Minimum selectable ISO date                      |
| `max`               | `max`            | `string`                   | `""`    | Maximum selectable ISO date                      |
| `locale`            | `locale`         | `string`                   | `""`    | BCP 47 locale override for the text and calendar |
| `first-day-of-week` | `firstDayOfWeek` | `number`                   | locale  | First weekday: `0` Sunday … `6` Saturday         |
| `required`          | `required`       | `boolean`                  | `false` | Requires a date                                  |
| `disabled`          | `disabled`       | `boolean`                  | `false` | Disables interaction                             |
| `invalid`           | `invalid`        | `boolean`                  | `false` | Forces the invalid state                         |
| `open`              | `open`           | `boolean`                  | `false` | Whether the calendar is open                     |
| `aria-label`        | `ariaLabel`      | `string`                   | `""`    | Accessible name when no visible label is used    |

### Events

| Event       | Detail                                   | Description                            |
| ----------- | ---------------------------------------- | -------------------------------------- |
| `lm-change` | `{ value: string }`                      | Emitted when the selected date changes |
| `lm-open`   | `{ presentation: 'popover' \| 'sheet' }` | Emitted when the calendar opens        |
| `lm-close`  | `{ presentation: 'popover' \| 'sheet' }` | Emitted when the calendar closes       |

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
| `value`        | Selected date or placeholder    |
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
| `cancel`       | Restores the previous date      |
| `done`         | Commits the draft date          |

### Read-only state

| Property               | Type      | Description                                    |
| ---------------------- | --------- | ---------------------------------------------- |
| `resolvedPresentation` | `string`  | Effective `popover` or `sheet` presentation    |
| `requiresConfirmation` | `boolean` | Whether the open overlay requires confirmation |

All pickers follow the shared [confirmation rule](../form-controls.md#picker-confirmation):
`auto` requires Cancel/Done on sheets and commits immediately on popovers,
`always` forces the footer and `never` disables it.

### CSS custom properties

| Property                  | Description        |
| ------------------------- | ------------------ |
| `--lm-date-picker-height` | Trigger height     |
| `--lm-date-picker-bg`     | Trigger background |
| `--lm-date-picker-fg`     | Text color         |
| `--lm-date-picker-border` | Border color       |

## Forms

`<lm-date-picker>` is form-associated. It submits `name=YYYY-MM-DD` only when a
date is selected, and implements `formResetCallback`,
`formStateRestoreCallback` and `formDisabledCallback`.

Validation covers `required`, `min` (`rangeUnderflow`), `max`
(`rangeOverflow`) and custom errors. Invalid controls set
`aria-invalid="true"` and expose the message with `aria-describedby`. Errors are
announced through a persistent polite status region.

## Keyboard and accessibility

- Enter, Space or Arrow Down opens the calendar; Escape closes it and returns
  focus to the trigger.
- The trigger uses `aria-haspopup="dialog"` with `aria-expanded` and
  `aria-controls`.
- Focus moves into the calendar on open; the full grid keyboard model is
  documented in [Calendar](./calendar.md).
- `presentation="auto"` uses a sheet on mobile and a popover otherwise.
- The sheet is a modal dialog: it traps focus, locks document scroll, closes
  with Escape, the backdrop or the close button and restores focus.
- Sheet title, close label, placeholder and validation errors are localized
  through `msg()` (`Elegir fecha`, `Cerrar`, `Elige una fecha`, etc. in Spanish)
  and update when the locale changes; the displayed date and nested calendar
  follow the active locale.
- Trigger, popover and sheet use logical properties and safe-area padding; the
  sheet stays inside narrow mobile/RTL viewports, the popover width is bounded
  and the nested calendar mirrors its navigation chevrons.
- Trigger/chevron transitions are disabled under
  `prefers-reduced-motion: reduce`, while the floating surface only transitions
  under `prefers-reduced-motion: no-preference`.
- Forced-colors mode maps trigger/close borders to `ButtonText`, error/required
  text to `Mark`, the floating surface border to `CanvasText` and focus to
  `Highlight`. A disabled trigger dims and cannot open the calendar.

## Contract

- Public: attributes, properties, methods, events, slots, parts and documented
  CSS properties.
- Private: shadow DOM structure, class names, ids and controllers.
- The visible date follows the active locale; the form value never does.

## Related

- [Calendar](./calendar.md)
- [Form controls](../form-controls.md)
- [Popover](./popover.md)
- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
