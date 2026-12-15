# Badge

Status: **beta**.

`<lm-badge>` is a compact label for status, counts or categories. It is not interactive.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/badge';
```

## Examples

```html
<lm-badge>New</lm-badge>
<lm-badge tone="success" variant="solid">Active</lm-badge>
<lm-badge tone="warning" variant="outline" pill>Review</lm-badge>
<lm-badge tone="danger" size="sm">3 failed</lm-badge>
```

## API

### Attributes and properties

| Attribute | Property  | Type                                                 | Default   | Description         |
| --------- | --------- | ---------------------------------------------------- | --------- | ------------------- |
| `tone`    | `tone`    | `neutral \| primary \| success \| warning \| danger` | `neutral` | Semantic color      |
| `variant` | `variant` | `solid \| soft \| outline`                           | `soft`    | Visual treatment    |
| `size`    | `size`    | `sm \| md \| lg`                                     | `md`      | Badge size          |
| `pill`    | `pill`    | `boolean`                                            | `false`   | Fully rounded shape |

### Slots

| Slot | Description   |
| ---- | ------------- |
| —    | Badge content |

### Parts

| Part   | Description     |
| ------ | --------------- |
| `base` | Badge container |

### CSS custom properties

| Property            | Description      |
| ------------------- | ---------------- |
| `--lm-badge-bg`     | Background color |
| `--lm-badge-color`  | Text color       |
| `--lm-badge-border` | Border color     |
| `--lm-badge-radius` | Corner radius    |

## Accessibility

- The badge content is plain text in the accessibility tree; it adds no role.
- Do not use color alone to convey status: include text.
- Badges are not focusable or clickable. Use a button or link when the label needs an action.
- Solid tones use the light/dark pairing from the token palette to keep text contrast.
- The badge has no animation or transitions; `forced-colors` keeps its border visible.

## Related

- [Button](./button.md)
- [Card](./card.md)
- [Accessibility](../accessibility.md)
