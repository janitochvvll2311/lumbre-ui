# Time zone list

Status: **experimental**.

`<lm-timezone-list>` is a presentational IANA time zone selector. It owns the
catalog, localized labels, offsets at a specific instant and the listbox focus,
but it does not render an input, overlay or form state. Pair it with
[Time zone picker](./timezone-picker.md) for a form control.

Search is keyboard typeahead: typing letters jumps to the first city, region,
identifier or offset that matches, without a search field.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/timezone-list';
```

## Examples

Full list with offsets:

```html
<lm-timezone-list value="Europe/Madrid"></lm-timezone-list>
```

Allowlist in a custom order:

```html
<lm-timezone-list id="zones" value="America/New_York"></lm-timezone-list>

<script>
  document.querySelector('#zones').zones = ['Europe/Madrid', 'America/New_York', 'Asia/Tokyo'];
</script>
```

Offsets at a fixed instant, with city-only labels:

```html
<lm-timezone-list
  value="Europe/Madrid"
  offset-at="2026-07-15T12:00:00Z"
  label-format="city"
  show-offset="false"
></lm-timezone-list>
```

## API

### Attributes and properties

| Attribute      | Property      | Type           | Default | Description                       |
| -------------- | ------------- | -------------- | ------- | --------------------------------- |
| `value`        | `value`       | `string`       | `""`    | Selected IANA zone                |
| `zones`        | `zones`       | `string[]`     | all     | Optional allowlist, kept in order |
| `locale`       | `locale`      | `string`       | active  | BCP 47 locale override            |
| `offset-at`    | `offsetAt`    | `string`       | now     | Instant used for offsets and DST  |
| `show-offset`  | `showOffset`  | `boolean`      | `true`  | Shows the offset beside each zone |
| `label-format` | `labelFormat` | `full \| city` | `full`  | `Europe / Madrid` or `Madrid`     |
| `label`        | `label`       | `string`       | `""`    | Accessible name for the listbox   |

### Events

| Event       | Detail              | Description                                 |
| ----------- | ------------------- | ------------------------------------------- |
| `lm-change` | `{ value: string }` | Emitted when the user activates a time zone |

### Methods

| Method    | Description                                 |
| --------- | ------------------------------------------- |
| `focus()` | Focuses the list and reveals the active row |
| `blur()`  | Blurs the list                              |

### Parts

| Part     | Description          |
| -------- | -------------------- |
| `base`   | The list wrapper     |
| `strip`  | The scroll container |
| `track`  | The focusable track  |
| `window` | The rendered window  |
| `option` | A time zone option   |
| `label`  | The zone label       |
| `offset` | The zone offset      |
| `empty`  | The empty message    |

### CSS custom properties

| Property                         | Description                       |
| -------------------------------- | --------------------------------- |
| `--lm-timezone-list-max-block`   | Maximum list height before scroll |
| `--lm-timezone-list-option-size` | Minimum option height             |

## Keyboard and accessibility

- The list is one vertical listbox with `aria-activedescendant`.
- Up and Down move the active option; Home and End jump to the bounds; PageUp
  and PageDown move ten options.
- Typing letters runs a typeahead against the city, region, identifier and
  offset. The buffer resets after 700 ms.
- Enter activates the focused option; clicking also activates it.
- Arrow navigation only moves focus; it does not change the value until the
  user activates an option.

## Contract

- Public: attributes, properties, methods, events, parts and documented CSS
  properties.
- Private: shadow DOM structure, class names and ids.
- The list emits the selected zone but never writes to a form.

## Related

- [Time zone picker](./timezone-picker.md)
- [Time list](./time-list.md)
- [Scrollbar](./scrollbar.md)
- [API guidelines](../api-guidelines.md)
