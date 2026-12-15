# Format phone

Status: **experimental**.

`<lm-format-phone>` formats a phone number with international numbering-plan
rules. It accepts E.164 input or national input plus a default country.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/format-phone';
```

## Examples

```html
<lm-format-phone value="+34 600 123 456"></lm-format-phone>
<lm-format-phone value="+34 600 123 456" format="international"></lm-format-phone>
<lm-format-phone value="600 123 456" country="ES" format="e164"></lm-format-phone>
```

React:

```tsx
<FormatPhone value="+1 202 555 0173" format="rfc3966" />
```

## API

### Attributes and properties

| Attribute | Property  | Type                                           | Default    |
| --------- | --------- | ---------------------------------------------- | ---------- |
| `value`   | `value`   | `string`                                       | `""`       |
| `country` | `country` | ISO 3166-1 alpha-2                             | `""`       |
| `format`  | `format`  | `national \| international \| e164 \| rfc3966` | `national` |

### Parts

| Part   | Description    |
| ------ | -------------- |
| `base` | Formatted text |

## Behavior

- E.164 values are parsed without a default country.
- National values need `country`, for example `600 123 456` plus `ES`.
- `format="national"` omits the country code and uses local grouping.
- `format="e164"` renders `+34600123456`.
- `format="rfc3966"` renders `tel:+34600123456`.
- Values that cannot be parsed are rendered as provided, trimmed.
- Formatting works while the number is still incomplete; validation is separate.

## Utility

The same logic is available without the component:

```ts
import {
  formatPhoneAsYouType,
  formatPhoneNumber,
  getPhoneCountries,
  getPhoneCountryCallingCode,
  getPhoneCountryName,
  isPhoneNumber,
  normalizePhoneNumber,
} from '@lumbre-ui/core/phone';

formatPhoneNumber('600 123 456', { defaultCountry: 'ES', format: 'e164' });
formatPhoneAsYouType('60012', 'ES');
normalizePhoneNumber('+34 600 123 456');
isPhoneNumber('+34 600 123 456');
```

`normalizePhoneNumber()` and `isPhoneNumber()` require a valid number.
`formatPhoneNumber()` only requires the text to be parseable.

## Accessibility

The component renders plain text. It does not change semantics or focus.

- Formatting follows international numbering-plan rules rather than locale
  copy: `e164` and `rfc3966` are canonical across locales, and national/
  international grouping comes from the numbering plan.
- Unparseable values are rendered as provided, trimmed; an empty value renders
  empty text.
- The host is inline and non-focusable with `white-space: nowrap`, keeping the
  number together on narrow and RTL layouts.
- The component adds no colors, animations or transitions: inherited text color
  works in forced-colors mode and reduced motion needs no override.

## Related

- [Format number](./format-number.md)
- [Format bytes](./format-bytes.md)
