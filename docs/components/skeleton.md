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
<lm-skeleton variant="rect" height="8rem" animation="pulse"></lm-skeleton>
```

Custom shapes and groups:

```html
<lm-skeleton
  variant="rect"
  count="3"
  direction="row"
  width="5rem"
  height="5rem"
  radius="1rem"
  aspect-ratio="1 / 1"
  last-width="5rem"
  animation="shimmer"
></lm-skeleton>
```

## API

| Attribute      | Property      | Type                       | Default  | Description                     |
| -------------- | ------------- | -------------------------- | -------- | ------------------------------- |
| `variant`      | `variant`     | `text \| rect \| circle`   | `text`   | Shape shortcut                  |
| `animation`    | `animation`   | `none \| shimmer \| pulse` | `none`   | Animation mode                  |
| `direction`    | `direction`   | `row \| column`            | `column` | Direction for repeated shapes   |
| `width`        | `width`       | `string`                   | `""`     | CSS width                       |
| `height`       | `height`      | `string`                   | `""`     | CSS height                      |
| `radius`       | `radius`      | `string`                   | `""`     | CSS border radius               |
| `aspect-ratio` | `aspectRatio` | `string`                   | `""`     | CSS aspect ratio                |
| `count`        | `count`       | `number`                   | `0`      | Number of shapes                |
| `last-width`   | `lastWidth`   | `string`                   | `""`     | Width of the final shape        |
| `lines`        | `lines`       | `number`                   | `1`      | Alias for `count`               |
| `animated`     | `animated`    | `boolean`                  | `false`  | Alias for `animation="shimmer"` |
| `label`        | `label`       | `string`                   | `""`     | Accessible loading label        |

CSS custom properties: `--lm-skeleton-width`, `--lm-skeleton-height`,
`--lm-skeleton-radius`, `--lm-skeleton-aspect`, `--lm-skeleton-gap`,
`--lm-skeleton-duration`.

## Accessibility

- Without `label`, the skeleton is decorative: its content is `aria-hidden="true"`.
- With `label`, it becomes a `role="status"` with an accessible name.
- Use `aria-busy` on the region that is loading and announce completion with a
  live region.
- `prefers-reduced-motion` disables shimmer and pulse, and no other transition
  runs.
- Logical sizing and the row/column flex direction keep skeletons responsive in
  RTL and narrow containers.
- Forced-colors mode draws each placeholder with a `CanvasText` border on a
  `Canvas` background and hides the shimmer overlay.
- There is no built-in copy: the optional loading label is supplied by the
  application.

## Related

- [Empty state](./empty-state.md)
- [Spinner](./spinner.md)
