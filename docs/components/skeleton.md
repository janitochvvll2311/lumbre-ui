# Skeleton

Status: **experimental**.

`<lm-skeleton>` renders a decorative loading placeholder for text, rectangles
and circles.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/skeleton';
```

## Examples

```html
<lm-skeleton animated lines="3"></lm-skeleton>
<lm-skeleton variant="circle" width="2.5rem" height="2.5rem"></lm-skeleton>
<lm-skeleton variant="rect" height="8rem" animated></lm-skeleton>
```

## API

| Attribute  | Property   | Type                     | Default | Description       |
| ---------- | ---------- | ------------------------ | ------- | ----------------- |
| `variant`  | `variant`  | `text \| rect \| circle` | `text`  | Shape             |
| `width`    | `width`    | `string`                 | `""`    | CSS width         |
| `height`   | `height`   | `string`                 | `""`    | CSS height        |
| `lines`    | `lines`    | `number`                 | `1`     | Text lines        |
| `animated` | `animated` | `boolean`                | `false` | Shimmer animation |

CSS custom properties: `--lm-skeleton-width`, `--lm-skeleton-height`,
`--lm-skeleton-gap`, `--lm-skeleton-duration`.

## Accessibility

- The skeleton is decorative: its content is `aria-hidden="true"`.
- Use `aria-busy` on the region that is loading and announce completion with a
  live region.
- `prefers-reduced-motion` disables the shimmer.

## Related

- [Empty state](./empty-state.md)
- [Spinner](./spinner.md)
