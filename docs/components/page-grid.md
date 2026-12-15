# Page grid

Status: **beta**.

`<lm-page-grid>` lays out a page in **12 columns on desktop, 8 on tablet and 4 on mobile**. It reads the inherited viewport mode from `data-viewport`, so a panel or iframe pinned to mobile behaves like mobile even on a wide screen.

It is a page-level primitive. Components keep using `lm-column`, `lm-row`, `lm-grid` and container queries for their internal layout.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/page-grid';
```

## Examples

Direct children span the full width by default:

```html
<lm-page-grid>
  <header>Header</header>
  <main>Content</main>
  <footer>Footer</footer>
</lm-page-grid>
```

Place sections with `data-span`. The value is the desktop column count and is clamped to the current mode:

```html
<lm-page-grid gap="lg">
  <main data-span="8">Content</main>
  <aside data-span="4">Sidebar</aside>
  <section data-span="4">Card</section>
  <section data-span="4">Card</section>
  <section data-span="4">Card</section>
</lm-page-grid>
```

On desktop the sidebar takes 4 of 12 columns. On tablet `data-span="8"` fills all 8 columns and the sidebar moves to the next row. On mobile every span is clamped to 4 columns.

## API

### Attributes and properties

| Attribute   | Property    | Type                                 | Default       | Description                             |
| ----------- | ----------- | ------------------------------------ | ------------- | --------------------------------------- |
| `gap`       | `gap`       | `none \| xs \| sm \| md \| lg \| xl` | mode spacing  | Space between rows and columns          |
| `container` | `container` | `inline-size \| none`                | `inline-size` | Size-container behavior for descendants |

The default gap is `1.5rem` on desktop, `1.25rem` on tablet and `1rem` on mobile.

### Child attributes

| Attribute   | Type     | Description                                                         |
| ----------- | -------- | ------------------------------------------------------------------- |
| `data-span` | `1`–`12` | Columns occupied on desktop, clamped to 8 on tablet and 4 on mobile |

Direct children without `data-span` span all available columns.

### Slots

| Slot        | Description   |
| ----------- | ------------- |
| _(default)_ | Page sections |

### CSS custom properties

| Property             | Description                                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `--lm-page-columns`  | Column count override, inherited from the element or any ancestor. Defaults to 12, 8 or 4 by mode                               |
| `--lm-page-grid-gap` | Space between rows and columns, inherited from the element or any ancestor. Overrides `gap`                                     |
| `--lm-content-max`   | Consumed as the host `max-inline-size`. Component fallback is `72rem`; with `tokens.css`, mobile sets `100%`                    |
| `--lm-page-gutter`   | Consumed as the host inline padding. Component fallback is `1.5rem`; with `tokens.css`, tablet uses `1.25rem` and mobile `1rem` |

## Page frame behavior

The host applies the page frame itself: `max-inline-size: var(--lm-content-max)` and `padding-inline: var(--lm-page-gutter)`. When embedding it inside an existing frame, reset both to avoid double gutters:

```css
lm-page-grid {
  --lm-content-max: 100%;
  --lm-page-gutter: 0;
}
```

## Responsive behavior

The host reflects the effective mode as `data-viewport`. Use it for placements that need a different span per mode:

```css
.page-main {
  grid-column: 1 / -1;
}

lm-page-grid[data-viewport='desktop'] .page-main {
  grid-column: span 8;
}

lm-page-grid[data-viewport='tablet'] .page-main {
  grid-column: span 5;
}
```

For blocks that must align to the page columns, span the full row and use `subgrid`:

```html
<lm-page-grid>
  <section data-span="12" style="display: grid; grid-template-columns: subgrid">
    <div style="grid-column: span 4">Aligned to page columns</div>
  </section>
</lm-page-grid>
```

Do not use `@media` for internal page layout. The mode is inherited from `data-viewport` and can be pinned on any ancestor.

## Accessibility

- The grid is presentational and keeps the semantics of its children.
- DOM order is reading order; do not reorder sections visually with grid placement.
- Use semantic elements (`header`, `main`, `aside`, `section`) as direct children.
- Spans are visual only; ensure the content remains understandable when everything stacks on mobile.
- Logical page margins and inline gutters mirror in RTL, and mobile mode clamps
  spans to four columns without overflowing the document.
- The grid adds no colors, animations or transitions and no built-in copy, so
  forced-colors and reduced-motion need no overrides and locale changes do not
  affect layout.

## Related

- [Column](./column.md)
- [Row](./row.md)
- [Grid](./grid.md)
- [Responsive](../responsive.md)
