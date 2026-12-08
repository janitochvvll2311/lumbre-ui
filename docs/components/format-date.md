# Format date

Status: **experimental**.

`<lm-format-date>` formats a date with `Intl.DateTimeFormat`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/format-date';
```

## Example

```html
<lm-format-date date="2024-03-05T12:00:00Z" time-zone="UTC"></lm-format-date>

<lm-format-date
  date="2024-03-05T12:00:00Z"
  time-zone="UTC"
  weekday="long"
  month="long"
  day="numeric"
  hour="2-digit"
  minute="2-digit"
></lm-format-date>
```

## API

### Attributes and properties

| Attribute        | Property       | Type                                            | Default   |
| ---------------- | -------------- | ----------------------------------------------- | --------- |
| `date`           | `date`         | `string`                                        | `""`      |
| `weekday`        | `weekday`      | `narrow \| short \| long`                       | `""`      |
| `era`            | `era`          | `narrow \| short \| long`                       | `""`      |
| `year`           | `year`         | `numeric \| 2-digit`                            | `numeric` |
| `month`          | `month`        | `numeric \| 2-digit \| narrow \| short \| long` | `numeric` |
| `day`            | `day`          | `numeric \| 2-digit`                            | `numeric` |
| `hour`           | `hour`         | `numeric \| 2-digit`                            | `""`      |
| `minute`         | `minute`       | `numeric \| 2-digit`                            | `""`      |
| `second`         | `second`       | `numeric \| 2-digit`                            | `""`      |
| `time-zone-name` | `timeZoneName` | `short \| long \| shortOffset…`                 | `""`      |
| `time-zone`      | `timeZone`     | IANA zone                                       | `""`      |
| `hour-format`    | `hourFormat`   | `auto \| 12 \| 24`                              | `auto`    |
| `locale`         | `locale`       | BCP 47 locale                                   | active    |

### Parts

| Part   | Description    |
| ------ | -------------- |
| `base` | Formatted text |

## Behavior

- Accepts any date string understood by `new Date()`.
- With the default parts it renders the locale's numeric date.
- Invalid dates render an empty string.
- Uses the active Lumbre locale unless `locale` is set.

## Accessibility

The component renders plain text. It does not change semantics or focus.

## Related

- [Relative time](./relative-time.md)
- [Format number](./format-number.md)
