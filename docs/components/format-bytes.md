# Format bytes

Status: **experimental**.

`<lm-format-bytes>` formats a byte or bit count using binary (1024) scaling and
`Intl.NumberFormat`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/format-bytes';
```

## Example

```html
<lm-format-bytes value="1536" display="long"></lm-format-bytes>
<lm-format-bytes value="1500" unit="bit" maximum-fraction-digits="0"></lm-format-bytes>
```

## API

### Attributes and properties

| Attribute                 | Property                | Type                      | Default | Description             |
| ------------------------- | ----------------------- | ------------------------- | ------- | ----------------------- |
| `value`                   | `value`                 | `number`                  | `0`     | Bytes or bits           |
| `unit`                    | `unit`                  | `byte \| bit`             | `byte`  | Base unit               |
| `display`                 | `display`               | `short \| long \| narrow` | `short` | Unit display            |
| `maximum-fraction-digits` | `maximumFractionDigits` | `number`                  | `1`     | Maximum fraction digits |
| `locale`                  | `locale`                | `string`                  | active  | BCP 47 locale override  |

### Parts

| Part   | Description    |
| ------ | -------------- |
| `base` | Formatted text |

## Behavior

- Uses 1024 as the base between units.
- Supports bytes and bits up to petabytes/petabits.
- Invalid values render an empty string.
- Uses the active Lumbre locale unless `locale` is set.

## Accessibility

The component renders plain text in the light accessible tree. It does not
change semantics or focus.

- Byte and bit unit names are localized with `Intl.NumberFormat` using the
  active Lumbre locale or the `locale` override; locale changes re-render the
  value.
- The host is inline and non-focusable with `white-space: nowrap`, so compact
  values stay together in narrow and RTL layouts.
- The component adds no colors, animations or transitions: inherited text color
  works in forced-colors mode and reduced motion needs no override. Invalid
  values render an empty string.
- There is no hardcoded copy; all labels come from the locale's unit
  formatting.

## Related

- [Format number](./format-number.md)
- [Relative time](./relative-time.md)
