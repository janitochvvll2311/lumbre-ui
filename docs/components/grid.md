# Grid

Status: **beta**.

`<lm-grid>` lays out its children in a responsive grid. By default it fits as many columns as the container allows, using `min` as the smallest column width. Set `columns` to use a fixed column count.

It declares `container-type: inline-size`, so descendants can adjust themselves with container queries instead of media queries. Set `container="none"` to opt out when the host is a flex item that must size to its content.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/grid';
```

## Examples

```html
<lm-grid min="16rem" gap="md">
  <article>One</article>
  <article>Two</article>
  <article>Three</article>
</lm-grid>
```

Fixed columns:

```html
<lm-grid columns="3" gap="lg">
  <div>One</div>
  <div>Two</div>
  <div>Three</div>
</lm-grid>
```

## API

### Attributes and properties

| Attribute   | Property    | Type                                            | Default       | Description                                  |
| ----------- | ----------- | ----------------------------------------------- | ------------- | -------------------------------------------- |
| `gap`       | `gap`       | `none \| xs \| sm \| md \| lg \| xl`            | `md`          | Space between items                          |
| `align`     | `align`     | `start \| center \| end \| stretch \| baseline` | `stretch`     | Cross-axis alignment                         |
| `container` | `container` | `inline-size \| none`                           | `inline-size` | Size-container behavior                      |
| `columns`   | `columns`   | `number`                                        | auto          | Fixed column count. `0` or omitted auto-fits |
| `min`       | `min`       | `string`                                        | `16rem`       | Minimum column width when auto-fitting       |

Unknown enum values fall back to the defaults. `min` accepts any CSS length.

### Slots

| Slot        | Description |
| ----------- | ----------- |
| _(default)_ | Grid items  |

### CSS custom properties

| Property            | Description                                 |
| ------------------- | ------------------------------------------- |
| `--lm-grid-gap`     | Space between items. Overrides `gap`        |
| `--lm-grid-min`     | Minimum column width. Equivalent to `min`   |
| `--lm-grid-columns` | Fixed column count. Equivalent to `columns` |

## Responsive behavior

Auto-fit adapts to the host width, not the viewport:

```html
<lm-grid min="14rem">…</lm-grid>
```

A `min` of `16rem` gives two columns in a 640px container and three in a 960px one, accounting for the gap. Use `columns` when the structure must stay fixed.

`container-type: inline-size` applies inline-size containment, so the host has no intrinsic inline size. Inside a row flex container, give it `flex: 1 1 auto` or an explicit inline size. If it must shrink-wrap its content, set `container="none"`.

## Accessibility

- The element is presentational and keeps the semantics of its children.
- Visual column order matches DOM order; do not reorder with CSS in a way that changes reading order.
- Keep focus order consistent with the DOM.
- Auto-fit tracks use `min(100%, min)` so columns collapse cleanly in RTL and
  narrow mobile containers; the host adds no focus stop or role.
- The primitive adds no colors, animations or transitions and no built-in copy,
  so forced-colors and reduced-motion need no overrides and locale changes do
  not affect layout.

## Related

- [Column](./column.md)
- [Row](./row.md)
- [Responsive](../responsive.md)
