# Table

Status: **experimental**.

`<lm-table>` renders a semantic `<table>` from column and row data, with optional
sortable headers, sticky header, striped and dense modes.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/table';
```

## Examples

```ts
const table = document.querySelector('lm-table');
table.columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role' },
];
table.rows = [
  { name: 'Ada Lovelace', role: 'Engineer' },
  { name: 'Grace Hopper', role: 'Admiral' },
];
```

```html
<lm-table caption="Team" striped sticky-header></lm-table>
```

Empty state:

```html
<lm-table empty-text="No members">
  <span slot="empty">Invite someone to get started.</span>
</lm-table>
```

Custom cell:

```lit
table.columns = [
  {
    key: 'name',
    label: 'Name',
    render: (value) => html`<strong>${value}</strong>`,
  },
];
```

## API

### Attributes and properties

| Attribute        | Property        | Type                | Default   | Description                |
| ---------------- | --------------- | ------------------- | --------- | -------------------------- |
| `caption`        | `caption`       | `string`            | `""`      | Table caption              |
| `striped`        | `striped`       | `boolean`           | `false`   | Alternating row background |
| `dense`          | `dense`         | `boolean`           | `false`   | Reduced row padding        |
| `sticky-header`  | `stickyHeader`  | `boolean`           | `false`   | Sticky header              |
| `empty-text`     | `emptyText`     | `string`            | `No data` | Empty state text           |
| `sort-key`       | `sortKey`       | `string`            | `""`      | Controlled sort key        |
| `sort-direction` | `sortDirection` | `asc \| desc \| ""` | `""`      | Controlled sort direction  |
| —                | `columns`       | `TableColumn[]`     | `[]`      | Column definitions         |
| —                | `rows`          | `TableRow[]`        | `[]`      | Row records                |

`TableColumn`: `{ key, label, align?, width?, sortable?, render? }`.

`TableRow`: record of values with an optional `id`.

### Slots

| Slot    | Description        |
| ------- | ------------------ |
| `empty` | Custom empty state |

### Parts

| Part          | Description                            |
| ------------- | -------------------------------------- |
| `scroll`      | Themed scroll container (lm-scrollbar) |
| `table`       | The table element                      |
| `head`        | The header row                         |
| `body`        | The body                               |
| `row`         | A body row                             |
| `cell`        | A body cell                            |
| `header-cell` | A header cell                          |
| `empty`       | The empty state cell                   |

### Events

| Event     | Detail               | Description                     |
| --------- | -------------------- | ------------------------------- |
| `lm-sort` | `{ key, direction }` | A sortable header was activated |

## Behavior

- Sorting is controlled: the component emits `lm-sort` and the host updates
  `sort-key`, `sort-direction` and the row order.
- `aria-sort` reflects the controlled sort state.
- Columns and rows are properties, not attributes.
- Cells render the row value unless the column provides `render`.

## Accessibility

- Uses a native `<table>` with `<th scope="col">`.
- The caption is rendered as a native `<caption>`.
- Sortable headers are buttons with the current `aria-sort` on the header cell.
- The table fallback label and empty text are localized through `msg()`
  (`Tabla`, `Sin datos` in Spanish); captions, columns and cells come from the
  application.
- Alignment uses logical `start`/`end`, sticky headers use block-start, and
  horizontal scrolling stays inside the themed scroll container so mobile
  viewports never overflow the document.
- Forced-colors mode maps borders, header backgrounds, focus rings and empty text
  to `CanvasText`, `Canvas` and `Highlight`. The table has no animations or
  transitions, so reduced motion needs no override.

## Related

- [Table ↔ cards recipe](../recipes/table-cards.md)
- [List](./list.md)
- [Pagination](./pagination.md)
