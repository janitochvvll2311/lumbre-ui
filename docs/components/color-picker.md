# Color picker

Status: **experimental**.

`<lm-color-picker>` is a form-associated color control. The trigger shows the
selected color as a swatch and text; the popover or sheet exposes a
saturation/brightness area, hue and optional alpha sliders, a textual value,
presets and the screen eyedropper when the browser supports it. The submitted
value is always a canonical hex string.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/color-picker';
```

## Examples

Basic picker:

```html
<lm-color-picker label="Brand color" name="brand" value="#4666e0"></lm-color-picker>
```

With alpha and presets:

```html
<lm-color-picker id="accent" label="Accent" name="accent" alpha value="#4666e080"></lm-color-picker>

<script>
  document.querySelector('#accent').presets = ['#16181d', '#4666e0', '#16a34a', '#dc2626'];
</script>
```

Textual RGB syntax:

```html
<lm-color-picker label="Brand color" format="rgb" value="#4666e0"></lm-color-picker>
```

Use a swatch without the form control:

```html
<lm-color-swatch color="#4666e0" label="Accent"></lm-color-swatch>
```

## API

### Attributes and properties

| Attribute       | Property       | Type                       | Default | Description                                   |
| --------------- | -------------- | -------------------------- | ------- | --------------------------------------------- |
| `size`          | `size`         | `sm \| md \| lg`           | `md`    | Control size                                  |
| `presentation`  | `presentation` | `auto \| popover \| sheet` | `auto`  | Presentation request                          |
| `confirmation`  | `confirmation` | `auto \| always \| never`  | `auto`  | Confirmation policy                           |
| `name`          | `name`         | `string`                   | `""`    | Form field name                               |
| `value`         | `value`        | `string`                   | `""`    | Canonical hex color                           |
| `alpha`         | `alpha`        | `boolean`                  | `false` | Enables alpha and 8-digit hex                 |
| `format`        | `format`       | `hex \| rgb \| hsl`        | `hex`   | Visible and editable syntax                   |
| `presets`       | `presets`      | `string[]`                 | `[]`    | Suggested colors (property)                   |
| `label`         | `label`        | `string`                   | `""`    | Visible label                                 |
| `help-text`     | `helpText`     | `string`                   | `""`    | Help text below the trigger                   |
| `error-message` | `errorMessage` | `string`                   | `""`    | Message used when invalid                     |
| `placeholder`   | `placeholder`  | `string`                   | `""`    | Text when no color is selected                |
| `required`      | `required`     | `boolean`                  | `false` | Requires a color                              |
| `disabled`      | `disabled`     | `boolean`                  | `false` | Disables interaction                          |
| `invalid`       | `invalid`      | `boolean`                  | `false` | Forces the invalid state                      |
| `open`          | `open`         | `boolean`                  | `false` | Whether the picker is open                    |
| `aria-label`    | `ariaLabel`    | `string`                   | `""`    | Accessible name when no visible label is used |
| `locale`        | `locale`       | `string`                   | `""`    | BCP 47 locale override                        |

### Events

| Event       | Detail                                   | Description                             |
| ----------- | ---------------------------------------- | --------------------------------------- |
| `lm-change` | `{ value: string }`                      | Emitted when the selected color changes |
| `lm-open`   | `{ presentation: 'popover' \| 'sheet' }` | Emitted when the picker opens           |
| `lm-close`  | `{ presentation: 'popover' \| 'sheet' }` | Emitted when the picker closes          |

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

| Part           | Description                          |
| -------------- | ------------------------------------ |
| `field`        | Label, trigger and help wrapper      |
| `label`        | Visible label                        |
| `required`     | Required indicator                   |
| `trigger`      | Trigger button                       |
| `swatch`       | Trigger color swatch                 |
| `value`        | Selected color or placeholder        |
| `help-text`    | Help or error message                |
| `surface`      | Floating surface                     |
| `popover`      | Anchored popover panel               |
| `backdrop`     | Sheet backdrop                       |
| `sheet`        | Sheet panel                          |
| `sheet-header` | Sheet title and close row            |
| `sheet-title`  | Sheet title                          |
| `close`        | Sheet close button                   |
| `body`         | Controls wrapper                     |
| `area`         | Saturation and brightness area       |
| `thumb`        | Area thumb                           |
| `hue`          | Hue slider                           |
| `alpha`        | Alpha slider                         |
| `value-input`  | Textual color input                  |
| `presets`      | Preset list                          |
| `preset`       | A preset button                      |
| `footer`       | Confirmation row, only when required |
| `cancel`       | Restores the previous color          |
| `done`         | Commits the draft color              |

The footer follows the shared [confirmation rule](../form-controls.md#picker-confirmation):
`auto` shows Cancel/Done on sheets, `always` shows it everywhere and `never`
commits immediately with no footer. `requiresConfirmation` exposes the
effective decision.

### CSS custom properties

| Property                      | Description        |
| ----------------------------- | ------------------ |
| `--lm-colorpicker-height`     | Trigger height     |
| `--lm-colorpicker-bg`         | Trigger background |
| `--lm-colorpicker-fg`         | Text color         |
| `--lm-colorpicker-border`     | Border color       |
| `--lm-colorpicker-area-block` | Area height        |

## Forms

`<lm-color-picker>` is form-associated. It submits `name=#rrggbb`, or
`name=#rrggbbaa` when `alpha` is enabled, only when a color is selected. It
implements `formResetCallback`, `formStateRestoreCallback` and
`formDisabledCallback`.

Validation covers `required`, invalid text input and custom errors. Values are
normalized to lowercase hex before being written to the form.

## Keyboard and accessibility

- Enter, Space or Arrow Down opens the picker; Escape closes it and returns
  focus to the trigger.
- The saturation/brightness area is a slider; arrows move saturation and
  brightness, Shift accelerates, Home and End set saturation bounds.
- Hue and alpha use native range sliders with localized labels.
- The eyedropper button is only shown when `EyeDropper` exists, the context is
  secure and the pointer is fine; touch-only devices hide it.
- Enter in the text input commits a color; invalid text sets `aria-invalid`.
- Presets are buttons with `aria-pressed`; the trigger swatch is decorative.
- `presentation="auto"` uses a sheet on mobile and a popover otherwise.
- The sheet traps focus, locks document scroll and restores focus on close.
- Built-in labels, preset group name, area description, slider/input labels,
  placeholders, validation errors and sheet copy are localized through `msg()`
  (`Elegir color`, `Saturación y brillo`, `Tono`, `Alfa`, `Valor del color`,
  `Preajustes`, `Cerrar`, `Elige un color.` in Spanish) and update live when the
  locale changes; percentages follow the active locale.
- Trigger and sheet structure use logical properties, so RTL mirrors the label
  row, sliders and close control; the color plane keeps physical left-to-right
  saturation coordinates so the thumb stays aligned with the pointer and
  gradient, while the hue and alpha gradients mirror in RTL. The popover is
  capped at `min(18rem, 100vw - 1rem)` and the sheet stays inside narrow
  viewports with safe-area padding.
- The trigger and chevron transitions are disabled under
  `prefers-reduced-motion: reduce`, and the floating surface only transitions
  under `prefers-reduced-motion: no-preference`.
- Forced-colors mode maps trigger/input/button/slider borders to `ButtonText`,
  focus outlines to `Highlight` and the floating surface border to
  `CanvasText`.

## Contract

- Public: attributes, properties, methods, events, slots, parts and documented
  CSS properties.
- Private: shadow DOM structure, class names, ids and controllers.
- The visible text follows `format` and the locale; the form value never does.

## Related

- [Color swatch](./color-swatch.md)
- [Form controls](../form-controls.md)
- [Popover](./popover.md)
- [API guidelines](../api-guidelines.md)
- [Accessibility](../accessibility.md)
