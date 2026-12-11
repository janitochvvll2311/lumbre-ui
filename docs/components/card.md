# Card

Status: **beta**.

`<lm-card>` groups related content on a surface. It composes optional media, header and footer regions around a body slot.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/card';
```

## Examples

```html
<lm-card>
  <h2 slot="header">Account</h2>
  <p>Signed in as Ada Lovelace.</p>
  <lm-badge slot="footer" tone="success">Active</lm-badge>
</lm-card>

<lm-card variant="elevated">
  <img slot="media" src="/cover.jpg" alt="Mountain trail" />
  <h3 slot="header">Weekend trail</h3>
  <p>12 km, moderate difficulty.</p>
</lm-card>
```

## API

### Attributes and properties

| Attribute | Property  | Type                            | Default   | Description       |
| --------- | --------- | ------------------------------- | --------- | ----------------- |
| `variant` | `variant` | `default \| elevated \| filled` | `default` | Surface treatment |

### Slots

| Slot     | Description                        |
| -------- | ---------------------------------- |
| —        | The card body                      |
| `media`  | Edge-to-edge media above the body  |
| `header` | Title or summary above the body    |
| `footer` | Actions or metadata below the body |

### Parts

| Part     | Description   |
| -------- | ------------- |
| `base`   | Card surface  |
| `media`  | Media region  |
| `header` | Header region |
| `body`   | Body region   |
| `footer` | Footer region |

### CSS custom properties

| Property            | Description        |
| ------------------- | ------------------ |
| `--lm-card-bg`      | Surface background |
| `--lm-card-border`  | Surface border     |
| `--lm-card-padding` | Inner padding      |
| `--lm-card-radius`  | Corner radius      |
| `--lm-card-shadow`  | Surface shadow     |

## Accessibility

- Cards add no landmark or heading semantics. Use the correct heading level inside `header` or the body.
- Provide meaningful `alt` text for `media` images, or `alt=""` when decorative.
- If the whole card is clickable, wrap it in a single link or button instead of adding click handlers to the surface.
- Footer actions must remain real buttons or links with keyboard support.

## Related

- [Table ↔ cards recipe](../recipes/table-cards.md)
- [Badge](./badge.md)
- [Divider](./divider.md)
- [Column](./column.md)
- [Accessibility](../accessibility.md)
