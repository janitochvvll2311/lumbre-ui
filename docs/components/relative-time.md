# Relative time

Status: **experimental**.

`<lm-relative-time>` formats a date relative to now with
`Intl.RelativeTimeFormat`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/relative-time';
```

## Example

```html
<lm-relative-time date="2024-01-07T12:00:00Z"></lm-relative-time>
<lm-relative-time date="2024-01-10T14:00:00Z" numeric="auto"></lm-relative-time>
<lm-relative-time date="2024-01-07T12:00:00Z" sync></lm-relative-time>
```

## API

### Attributes and properties

| Attribute | Property  | Type                      | Default |
| --------- | --------- | ------------------------- | ------- |
| `date`    | `date`    | `string`                  | `""`    |
| `format`  | `format`  | `long \| short \| narrow` | `long`  |
| `numeric` | `numeric` | `always \| auto`          | `auto`  |
| `sync`    | `sync`    | `boolean`                 | `false` |
| `locale`  | `locale`  | BCP 47 locale             | active  |

### Parts

| Part   | Description    |
| ------ | -------------- |
| `base` | Formatted text |

## Behavior

- Chooses seconds, minutes, hours, days, weeks, months or years automatically.
- `sync` refreshes the text every minute while connected.
- Synchronization only runs in the browser.
- Invalid dates render an empty string.

## Accessibility

The component renders plain text. With `sync`, screen readers are not notified
on every refresh; announce important changes from the application when needed.

## Related

- [Format date](./format-date.md)
- [Format number](./format-number.md)
