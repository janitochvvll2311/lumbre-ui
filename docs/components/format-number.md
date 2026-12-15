# Format number

Status: **experimental**.

`<lm-format-number>` formats a number with `Intl.NumberFormat`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/format-number';
```

## Example

```html
<lm-format-number value="1234.5"></lm-format-number>

<lm-format-number value="12.5" type="currency" currency="EUR"></lm-format-number>
<lm-format-number value="0.25" type="percent"></lm-format-number>
```

## API

### Attributes and properties

| Attribute                 | Property                | Type                                     | Default   |
| ------------------------- | ----------------------- | ---------------------------------------- | --------- |
| `value`                   | `value`                 | `number`                                 | `0`       |
| `type`                    | `type`                  | `decimal \| percent \| currency`         | `decimal` |
| `currency`                | `currency`              | ISO 4217                                 | `""`      |
| `currency-display`        | `currencyDisplay`       | `symbol \| narrowSymbol \| code \| name` | `symbol`  |
| `minimum-fraction-digits` | `minimumFractionDigits` | `number`                                 | locale    |
| `maximum-fraction-digits` | `maximumFractionDigits` | `number`                                 | locale    |
| `minimum-integer-digits`  | `minimumIntegerDigits`  | `number`                                 | locale    |
| `no-grouping`             | `noGrouping`            | `boolean`                                | `false`   |
| `locale`                  | `locale`                | BCP 47 locale                            | active    |

### Parts

| Part   | Description    |
| ------ | -------------- |
| `base` | Formatted text |

## Behavior

- `type="currency"` requires `currency`; without it the output is empty.
- Uses the active Lumbre locale unless `locale` is set.
- Invalid options render an empty string.

## Accessibility

The component renders plain text. It does not change semantics or focus.

- Output is localized with `Intl.NumberFormat` using the active Lumbre locale
  or the `locale` override; switching the active locale re-renders the value.
- No copy is hardcoded by the component, so number/currency text follows the
  selected locale.
- The host is inline, non-focusable and `white-space: nowrap`, keeping the
  formatted value together on mobile and in RTL contexts.
- The component adds no colors, animations or transitions: inherited text color
  works in forced-colors mode and reduced motion needs no override. Invalid
  options or a currency format without a currency render an empty string.

## Related

- [Format bytes](./format-bytes.md)
- [Format date](./format-date.md)
