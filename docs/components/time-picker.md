# Time picker

Status: **experimental**.

`<lm-time-picker>` is a form-associated time control. The trigger shows the
selected time in the active locale and opens a [Time list](./time-list.md) in
an anchored popover or a bottom sheet. The submitted value is always a local
time (`HH:mm` or `HH:mm:ss`).

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/time-picker';
```

## Examples

Basic picker:

```html
<lm-time-picker label="Start time" name="start" value="09:30"></lm-time-picker>
```

Hour precision:

```html
<lm-time-picker label="Hour" name="hour" precision="hour" value="09:00"></lm-time-picker>
```

Seconds, a step and a range:

```html
<lm-time-picker
  label="Check-in"
  name="check-in"
  precision="second"
  step="5"
  min="08:00"
  max="17:30"
  value="09:30:00"
></lm-time-picker>
```

Placeholder, help text and invalid state:

```html
<lm-time-picker
  label="Start time"
  name="start"
  placeholder="Choose a time"
  help-text="Office hours are 9 to 17."
></lm-time-picker>

<lm-time-picker
  label="Start time"
  name="start"
  invalid
  error-message="Choose a valid time."
></lm-time-picker>
```

Force a presentation:

```html
<lm-time-picker label="Start time" presentation="sheet"></lm-time-picker>
```

## API

### Attributes and properties

| Attribute       | Property       | Type                       | Default  | Description                                   |
| --------------- | -------------- | -------------------------- | -------- | --------------------------------------------- |
| `size`          | `size`         | `sm \| md \| lg`           | `md`     | Control size                                  |
| `presentation`  | `presentation` | `auto \| popover \| sheet` | `auto`   | Presentation request                          |
| `confirmation`  | `confirmation` | `auto \| always \| never`  | `auto`   | Confirmation policy                           |
| `name`          | `name`         | `string`                   | `""`     | Form field name                               |
| `value`         | `value`        | `string`                   | `""`     | Selected local time (`HH:mm[:ss]`)            |
| `label`         | `label`        | `string`                   | `""`     | Visible label                                 |
| `help-text`     | `helpText`     | `string`                   | `""`     | Help text below the trigger                   |
| `error-message` | `errorMessage` | `string`                   | `""`     | Message used when invalid                     |
| `placeholder`   | `placeholder`  | `string`                   | `""`     | Text when no time is selected                 |
| `min`           | `min`          | `string`                   | `""`     | Minimum selectable time                       |
| `max`           | `max`          | `string`                   | `""`     | Maximum selectable time                       |
| `step`          | `step`         | `number`                   | `15`     | Minute increment                              |
| `precision`     | `precision`    | `hour \| minute \| second` | `minute` | Slot precision                                |
| `hour-format`   | `hourFormat`   | `auto \| 12 \| 24`         | `auto`   | Hour display format                           |
| `locale`        | `locale`       | `string`                   | `""`     | BCP 47 locale override                        |
| `required`      | `required`     | `boolean`                  | `false`  | Requires a time                               |
| `disabled`      | `disabled`     | `boolean`                  | `false`  | Disables interaction                          |
| `invalid`       | `invalid`      | `boolean`                  | `false`  | Forces the invalid state                      |
| `open`          | `open`         | `boolean`                  | `false`  | Whether the picker is open                    |
| `aria-label`    | `ariaLabel`    | `string`                   | `""`     | Accessible name when no visible label is used |

### Events

| Event       | Detail                                   | Description                            |
| ----------- | ---------------------------------------- | -------------------------------------- |
| `lm-change` | `{ value: string }`                      | Emitted when the selected time changes |
| `lm-open`   | `{ presentation: 'popover' \| 'sheet' }` | Emitted when the picker opens          |
| `lm-close`  | `{ presentation: 'popover' \| 'sheet' }` | Emitted when the picker closes         |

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
| `resolvedHourFormat`         | Effective `12` or `24` hour format                           |

### Slots

| Slot        | Description                         |
| ----------- | ----------------------------------- |
| `label`     | Label content; wins over `label`    |
| `help-text` | Help content; wins over `help-text` |

### Parts

| Part           | Description                          |
| -------------- | ------------------------------------ |
| `field`        | Label, trigger and help wrapper      |
| `label`        | Visible label                        |
| `required`     | Required indicator                   |
| `trigger`      | Trigger button                       |
| `icon`         | Clock icon                           |
| `value`        | Selected time or placeholder         |
| `help-text`    | Help or error message                |
| `surface`      | Floating surface                     |
| `popover`      | Anchored popover panel               |
| `backdrop`     | Sheet backdrop                       |
| `sheet`        | Sheet panel                          |
| `sheet-header` | Sheet title and close row            |
| `sheet-title`  | Sheet title                          |
| `close`        | Sheet close button                   |
| `list`         | The time list element                |
| `footer`       | Confirmation row, only when required |
| `cancel`       | Restores the previous time           |
| `done`         | Commits the draft time               |

The footer follows the shared [confirmation rule](../form-controls.md#picker-confirmation):
`auto` shows Cancel/Done on sheets, `always` shows it everywhere and `never`
commits immediately with no footer. `requiresConfirmation` exposes the
effective decision.

### CSS custom properties

| Property                  | Description        |
| ------------------------- | ------------------ |
| `--lm-time-picker-height` | Trigger height     |
| `--lm-time-picker-bg`     | Trigger background |
| `--lm-time-picker-fg`     | Text color         |
| `--lm-time-picker-border` | Border color       |

## Forms

`<lm-time-picker>` is form-associated. It submits `name=HH:mm` (or
`name=HH:mm:ss` with second precision) only when a time is selected, and
implements `formResetCallback`, `formStateRestoreCallback` and
`formDisabledCallback`.

Validation covers `required`, `min` (`rangeUnderflow`), `max`
(`rangeOverflow`) and custom errors. Invalid controls set
`aria-invalid="true"` and expose the message with `aria-describedby`. Errors are
announced through a persistent polite status region.

Values are normalized to the configured precision and step before being
written to the form.

## Keyboard and accessibility

- Enter, Space or Arrow Down opens the picker; Escape closes it and returns
  focus to the trigger.
- The trigger uses `aria-haspopup="dialog"` with `aria-expanded` and
  `aria-controls`.
- Focus moves into the vertical step strip on open. Strip navigation is
  documented in [Time list](./time-list.md); Enter confirms and closes.
- When confirmation is required, Cancel/Done commits or restores the draft;
  otherwise arrow keys and Enter commit immediately.
- `presentation="auto"` uses a sheet on mobile and a popover otherwise.
- The sheet is a modal dialog: it traps focus, locks document scroll, closes
  with Escape, the backdrop or the close button and restores focus.
- Sheet title, close label, placeholder and validation errors are localized
  through `msg()` (`Elegir hora`, `Cerrar`, `Elige una hora`, etc. in Spanish)
  and update when the locale changes; the nested time list follows the active
  locale and hour format.
- Trigger, popover and sheet use logical properties and safe-area padding; the
  popover is capped at `min(18rem, 100vw - 1rem)`, the sheet stays inside narrow
  viewports and the list is centered on sheets.
- Trigger/chevron transitions are disabled under
  `prefers-reduced-motion: reduce`, while the floating surface only transitions
  under `prefers-reduced-motion: no-preference`.
- Forced-colors mode maps trigger/close borders to `ButtonText`, error/required
  text to `Mark`, the floating surface border to `CanvasText` and focus to
  `Highlight`. A disabled trigger dims and cannot open the picker.

## Contract

- Public: attributes, properties, methods, events, slots, parts and documented
  CSS properties.
- Private: shadow DOM structure, class names, ids and controllers.
- The visible time follows the active locale and hour format; the form value
  never does.

## Related

- [Time list](./time-list.md)
- [Date picker](./date-picker.md)
- [Form controls](../form-controls.md)
- [Popover](./popover.md)
- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
