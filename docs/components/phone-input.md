# Phone input

Status: **experimental**.

`<lm-phone-input>` is a form-associated international phone input with a
country selector. It stores a canonical E.164 value while showing a national or
international format.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/phone-input';
```

## Examples

```html
<lm-phone-input label="Phone" name="phone" country="ES"></lm-phone-input>

<lm-phone-input
  label="Phone"
  name="phone"
  country="ES"
  format="international"
  help-text="Include the country code if you move."
></lm-phone-input>
```

Required with validation:

```html
<lm-phone-input label="Contact phone" name="phone" country="US" required> </lm-phone-input>
```

React:

```tsx
<PhoneInput
  label="Phone"
  name="phone"
  country="ES"
  onLmChange={(event) => setPhone(event.detail.value)}
/>
```

## API

### Attributes and properties

| Attribute       | Property       | Type                        | Default    |
| --------------- | -------------- | --------------------------- | ---------- |
| `value`         | `value`        | E.164 string                | `""`       |
| `country`       | `country`      | ISO 3166-1 alpha-2          | `""`       |
| `format`        | `format`       | `national \| international` | `national` |
| `size`          | `size`         | `sm \| md \| lg`            | `md`       |
| `name`          | `name`         | `string`                    | `""`       |
| `label`         | `label`        | `string`                    | `""`       |
| `required`      | `required`     | `boolean`                   | `false`    |
| `disabled`      | `disabled`     | `boolean`                   | `false`    |
| `readonly`      | `readonly`     | `boolean`                   | `false`    |
| `placeholder`   | `placeholder`  | `string`                    | `""`       |
| `autocomplete`  | `autocomplete` | `string`                    | `tel`      |
| `invalid`       | `invalid`      | `boolean`                   | `false`    |
| `error-message` | `errorMessage` | `string`                    | `""`       |

### Parts

| Part              | Description                            |
| ----------------- | -------------------------------------- |
| `field`           | Label, control and help wrapper.       |
| `label`           | Visible label.                         |
| `required`        | Required indicator.                    |
| `control`         | Control frame.                         |
| `country-popover` | Popover that anchors the country list. |
| `country`         | Country trigger button.                |
| `country-scroll`  | Themed scroller for the country list.  |
| `country-list`    | Virtualized listbox of countries.      |
| `flag`            | Selected country flag.                 |
| `prefix`          | Selected calling code.                 |
| `input`           | Native phone input.                    |
| `help-text`       | Help or error message.                 |

### CSS custom properties

| Property                  | Description         |
| ------------------------- | ------------------- |
| `--lm-phone-input-height` | Control height.     |
| `--lm-phone-input-bg`     | Control background. |
| `--lm-phone-input-fg`     | Text color.         |
| `--lm-phone-input-border` | Border color.       |

## Behavior

- `value` is always canonical E.164 when it can be validated.
- National input such as `600 123 456` uses `country` as the default region.
- The input formats partial numbers while typing. Backspace over a formatting
  character also removes the adjacent digit so deletion stays natural.
- On blur or Enter the number is normalized and formatted according to
  `format`.
- Pasting an international number updates the country selector when it can be
  inferred.
- Invalid or incomplete numbers keep `value` empty and show a localized error
  after the field is touched.
- The country picker is composed with `lm-popover`, `lm-scrollbar`, `lm-option`
  and `lm-flag`. The trigger shows only the flag and calling code. Each list row
  is a single line with the flag, the localized country name and the calling
  code.
- The country list is virtualized with a fixed-row window. Only the visible
  rows plus a small overscan are in the DOM, so flags and options load as the
  user scrolls instead of rendering all countries at once.
- Typing a letter inside the country list jumps to the next country whose name
  starts with that letter. Additional letters narrow the match, spaces are
  ignored, and repeating the same letter cycles through countries that share
  that initial. Typeahead moves the active row without selecting it.
- `formResetCallback` restores the default `value` attribute.

## Events

| Event       | Detail             | When              |
| ----------- | ------------------ | ----------------- |
| `lm-input`  | `{ value, text }`  | On every edit.    |
| `lm-change` | `{ value, valid }` | On blur or Enter. |

## Accessibility

- The phone input uses the field label and the standard help/error wiring.
- The country selector has its own accessible “Country” label.
- The virtualized country picker uses a listbox with
  `aria-activedescendant`, so keyboard focus stays on the list while the active
  country changes.
- The flags are decorative. Each country option combines the country name and
  calling code in its accessible label.
- Required, invalid and described-by state are exposed on the native input.
- The country trigger label and invalid message are localized through `msg()`
  (for example `País` and `Introduce un número de teléfono válido` in Spanish).
- Logical layout mirrors the country selector and input in RTL, and the mobile
  presentation keeps the list within the viewport while respecting safe areas.
- `prefers-reduced-motion` disables control transitions, while forced-colors
  maps borders, focus and errors to `ButtonText`, `Highlight` and `Mark`.
- Disabled, readonly, invalid and size states are covered.

## Related

- [Format phone](./format-phone.md)
- [Flag](./flag.md)
- [Field](./field.md)
