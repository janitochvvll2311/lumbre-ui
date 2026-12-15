# Divider

Status: **beta**.

`<lm-divider>` separates groups of content. It is exposed as a separator by default and can be hidden from assistive technology when the line is purely decorative.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/divider';
```

## Examples

```html
<lm-divider></lm-divider>

<div class="toolbar">
  <span>Inbox</span>
  <lm-divider vertical></lm-divider>
  <span>Archive</span>
</div>

<lm-divider decorative></lm-divider>
```

## API

### Attributes and properties

| Attribute    | Property     | Type      | Default | Description                           |
| ------------ | ------------ | --------- | ------- | ------------------------------------- |
| `vertical`   | `vertical`   | `boolean` | `false` | Vertical divider between inline items |
| `decorative` | `decorative` | `boolean` | `false` | Hidden from assistive technology      |

### Parts

| Part   | Description |
| ------ | ----------- |
| `base` | The line    |

### CSS custom properties

| Property                 | Description                          |
| ------------------------ | ------------------------------------ |
| `--lm-divider-color`     | Line color                           |
| `--lm-divider-thickness` | Line thickness                       |
| `--lm-divider-length`    | Minimum length of a vertical divider |

## Accessibility

- The host exposes `role="separator"` and `aria-orientation` matching `vertical`.
- `decorative` switches the role to `presentation` and removes the orientation.
- The line uses logical borders, so horizontal and vertical dividers follow RTL direction.
- The line uses `CanvasText` in `forced-colors` and has no motion.

## Related

- [Card](./card.md)
- [Accessibility](../accessibility.md)
