# Combobox

Status: **experimental**.

`<lm-combobox>` is a searchable single-select input. It filters the slotted
options while typing, commits the selection with Enter or a click, and
participates in native forms.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/combobox';
```

## Examples

```html
<lm-combobox label="Country" name="country" placeholder="Search a country">
  <option value="es">Spain</option>
  <option value="fr">France</option>
  <option value="pt" disabled>Portugal</option>
</lm-combobox>
```

Rich options with `lm-option`:

```html
<lm-combobox label="Assignee" name="assignee">
  <lm-option value="ana" label="Ana Ruiz">
    <span slot="description">Design</span>
  </lm-option>
  <lm-option value="leo" label="Leo Martín">
    <span slot="description">Engineering</span>
  </lm-option>
</lm-combobox>
```

Adaptive presentation and sizes:

```html
<lm-combobox presentation="sheet" size="sm" label="City">…</lm-combobox>
```

## API

| Attribute       | Property       | Type                       | Default | Description                   |
| --------------- | -------------- | -------------------------- | ------- | ----------------------------- |
| `value`         | `value`        | `string`                   | `""`    | Selected value                |
| `open`          | `open`         | `boolean`                  | `false` | Whether the listbox is open   |
| `presentation`  | `presentation` | `auto \| popover \| sheet` | `auto`  | Adaptive presentation         |
| `size`          | `size`         | `sm \| md \| lg`           | `md`    | Control size                  |
| `placeholder`   | `placeholder`  | `string`                   | `""`    | Text when nothing is selected |
| `label`         | `label`        | `string`                   | `""`    | Visible and accessible label  |
| `help-text`     | `helpText`     | `string`                   | `""`    | Help text                     |
| `error-message` | `errorMessage` | `string`                   | `""`    | Error message                 |
| `name`          | `name`         | `string`                   | `""`    | Form field name               |
| `required`      | `required`     | `boolean`                  | `false` | Requires a value              |
| `disabled`      | `disabled`     | `boolean`                  | `false` | Disables the control          |
| `aria-label`    | `ariaLabel`    | `string`                   | `""`    | Accessible name when no label |

Slots: default (`option`/`lm-option` children), `label`, `help-text`.

Parts: `field`, `label`, `required`, `control`, `input`, `listbox`, `option`,
`help-text`, `surface`, `popover`, `backdrop`, `sheet`.

CSS custom properties: `--lm-combobox-height`, `--lm-combobox-bg`,
`--lm-combobox-fg`, `--lm-combobox-border`.

Events:

- `lm-input` while typing. `detail.value` is the current query.
- `lm-change` when the selection changes. `detail.value` is the selected value.
- `lm-open` and `lm-close` with `detail.presentation`.

## Accessibility

- The input is a `combobox` with `aria-expanded`, `aria-controls`,
  `aria-autocomplete="list"` and `aria-activedescendant`; focus stays in the
  input.
- Options are `option` elements with `aria-selected` and `aria-disabled`.
- Arrow keys move, Home/End jump, Enter selects, Escape closes and Tab leaves
  the control.
- Filtering ignores case and diacritics.
- The label, help and error messages are wired with `for` and
  `aria-describedby`.
- The sheet presentation is modal; the popover presentation keeps the input
  focused.
- `forced-colors` and `prefers-reduced-motion` are respected by the shared
  styles.

## Related

- [Select](./select.md)
- [Dropdown](./dropdown.md)
- [Command palette](./command-palette.md)
