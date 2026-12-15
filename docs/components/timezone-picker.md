# Time zone picker

Status: **experimental**.

`<lm-timezone-picker>` is a form-associated IANA time zone control. The trigger
shows the localized zone and its offset at `offset-at`; the popover or sheet
contains a [Time zone list](./timezone-list.md) with keyboard typeahead. The
submitted value is the IANA identifier (`Europe/Madrid`).

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/timezone-picker';
```

## Examples

Basic picker:

```html
<lm-timezone-picker label="Time zone" name="zone" value="Europe/Madrid"></lm-timezone-picker>
```

Allowlist and a fixed offset instant:

```html
<lm-timezone-picker
  id="team-zone"
  label="Team zone"
  name="team-zone"
  offset-at="2026-07-15T12:00:00Z"
></lm-timezone-picker>

<script>
  document.querySelector('#team-zone').zones = ['Europe/Madrid', 'America/New_York', 'Asia/Tokyo'];
</script>
```

City labels without offsets:

```html
<lm-timezone-picker
  label="Time zone"
  label-format="city"
  show-offset="false"
  value="Europe/Madrid"
></lm-timezone-picker>
```

Required and invalid:

```html
<lm-timezone-picker label="Time zone" name="zone" required></lm-timezone-picker>

<lm-timezone-picker
  label="Time zone"
  name="zone"
  invalid
  error-message="Choose a valid zone."
></lm-timezone-picker>
```

Use the list without the form control:

```html
<lm-timezone-list value="Europe/Madrid"></lm-timezone-list>
```

## API

### Attributes and properties

| Attribute       | Property       | Type                       | Default | Description                                   |
| --------------- | -------------- | -------------------------- | ------- | --------------------------------------------- |
| `size`          | `size`         | `sm \| md \| lg`           | `md`    | Control size                                  |
| `presentation`  | `presentation` | `auto \| popover \| sheet` | `auto`  | Presentation request                          |
| `confirmation`  | `confirmation` | `auto \| always \| never`  | `auto`  | Confirmation policy                           |
| `name`          | `name`         | `string`                   | `""`    | Form field name                               |
| `value`         | `value`        | `string`                   | `""`    | Selected IANA zone                            |
| `zones`         | `zones`        | `string[]`                 | all     | Optional allowlist, kept in order             |
| `offset-at`     | `offsetAt`     | `string`                   | now     | Instant used for offsets and DST              |
| `show-offset`   | `showOffset`   | `boolean`                  | `true`  | Shows the offset in the trigger and options   |
| `label-format`  | `labelFormat`  | `full \| city`             | `full`  | `Europe / Madrid` or `Madrid`                 |
| `label`         | `label`        | `string`                   | `""`    | Visible label                                 |
| `help-text`     | `helpText`     | `string`                   | `""`    | Help text below the trigger                   |
| `error-message` | `errorMessage` | `string`                   | `""`    | Message used when invalid                     |
| `placeholder`   | `placeholder`  | `string`                   | `""`    | Text when no zone is selected                 |
| `locale`        | `locale`       | `string`                   | `""`    | BCP 47 locale override                        |
| `required`      | `required`     | `boolean`                  | `false` | Requires a zone                               |
| `disabled`      | `disabled`     | `boolean`                  | `false` | Disables interaction                          |
| `invalid`       | `invalid`      | `boolean`                  | `false` | Forces the invalid state                      |
| `open`          | `open`         | `boolean`                  | `false` | Whether the picker is open                    |
| `aria-label`    | `ariaLabel`    | `string`                   | `""`    | Accessible name when no visible label is used |

### Events

| Event       | Detail                                   | Description                            |
| ----------- | ---------------------------------------- | -------------------------------------- |
| `lm-change` | `{ value: string }`                      | Emitted when the selected zone changes |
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
| `icon`         | Globe icon                      |
| `value`        | Selected zone or placeholder    |
| `help-text`    | Help or error message           |
| `surface`      | Floating surface                |
| `popover`      | Anchored popover panel          |
| `backdrop`     | Sheet backdrop                  |
| `sheet`        | Sheet panel                     |
| `sheet-header` | Sheet title and close row       |
| `sheet-title`  | Sheet title                     |
| `close`        | Sheet close button              |
| `list`         | The time zone list element      |
| `footer`       | Cancel/Done row when confirming |
| `cancel`       | Restores the previous zone      |
| `done`         | Commits the draft zone          |

All pickers follow the shared [confirmation rule](../form-controls.md#picker-confirmation).
`auto` requires Cancel/Done on sheets, `always` forces it and `never` commits
immediately. `requiresConfirmation` exposes the effective decision.

### CSS custom properties

| Property                      | Description        |
| ----------------------------- | ------------------ |
| `--lm-timezone-picker-height` | Trigger height     |
| `--lm-timezone-picker-bg`     | Trigger background |
| `--lm-timezone-picker-fg`     | Text color         |
| `--lm-timezone-picker-border` | Border color       |

## Forms

`<lm-timezone-picker>` is form-associated. It submits `name=Europe/Madrid` only
when a zone is selected and implements `formResetCallback`,
`formStateRestoreCallback` and `formDisabledCallback`.

Validation covers `required`, invalid IANA identifiers and custom errors.

## Keyboard and accessibility

- Enter, Space or Arrow Down opens the picker; Escape closes it and returns
  focus to the trigger.
- Focus moves into the list on open. Typing letters jumps to a matching zone;
  Enter selects and closes.
- Up and Down move the active option without changing the value; Home, End,
  PageUp and PageDown jump through the list.
- `presentation="auto"` uses a sheet on mobile and a popover otherwise.
- The sheet is a modal dialog: it traps focus, locks document scroll, closes
  with Escape, the backdrop or the close button and restores focus.
- Sheet title, close label, placeholder and validation errors are localized
  through `msg()` (`Elegir zona horaria`, `Cerrar`, `Elige una zona horaria`,
  etc. in Spanish) and update when the locale changes; the nested list follows
  the active locale for labels and offsets.
- Trigger, popover and sheet use logical properties and safe-area padding; the
  popover is capped at `min(20rem, 100vw - 1rem)` and the sheet stays inside
  narrow RTL/LTR viewports.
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
- The visible zone follows the locale and label format; the form value is
  always the IANA identifier.

## Related

- [Time zone list](./timezone-list.md)
- [Time picker](./time-picker.md)
- [Form controls](../form-controls.md)
- [Popover](./popover.md)
- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
