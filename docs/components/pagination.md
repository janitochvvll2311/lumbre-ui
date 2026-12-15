# Pagination

Status: **beta**.

`<lm-pagination>` navigates between pages. It renders boundary pages, siblings around the current page and ellipses for gaps, with native buttons for keyboard and assistive technology support.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/pagination';
```

## Examples

```html
<lm-pagination total="12" page="6"></lm-pagination>
```

Compact range:

```html
<lm-pagination total="40" page="20" siblings="0" boundary="1"></lm-pagination>
```

Listen to changes:

```ts
pagination.addEventListener('lm-change', (event) => {
  const { page, previousPage } = event.detail;
  loadPage(page, previousPage);
});
```

## API

### Attributes and properties

| Attribute  | Property   | Type      | Default | Description                         |
| ---------- | ---------- | --------- | ------- | ----------------------------------- |
| `page`     | `page`     | `number`  | `1`     | Current page, 1-based               |
| `total`    | `total`    | `number`  | `1`     | Total number of pages               |
| `siblings` | `siblings` | `number`  | `1`     | Pages shown on each side of current |
| `boundary` | `boundary` | `number`  | `1`     | Pages shown at each end             |
| `disabled` | `disabled` | `boolean` | `false` | Disables every control              |
| `label`    | `label`    | `string`  | `""`    | Accessible landmark name            |

`page` is clamped to `1…total`. The read-only `items` property returns the rendered pages and `ellipsis` markers.

### Events

| Event       | Detail                   |
| ----------- | ------------------------ |
| `lm-change` | `{ page, previousPage }` |

### Parts

| Part       | Description             |
| ---------- | ----------------------- |
| `nav`      | The navigation landmark |
| `list`     | The ordered list        |
| `item`     | Each list item          |
| `button`   | Page buttons            |
| `current`  | The current page button |
| `prev`     | Previous page button    |
| `next`     | Next page button        |
| `ellipsis` | Truncation indicator    |

### CSS custom properties

| Property                        | Description             |
| ------------------------------- | ----------------------- |
| `--lm-pagination-gap`           | Space between controls  |
| `--lm-pagination-size`          | Minimum control size    |
| `--lm-pagination-bg`            | Control background      |
| `--lm-pagination-color`         | Control text color      |
| `--lm-pagination-current-bg`    | Current page background |
| `--lm-pagination-current-color` | Current page text color |

## Accessibility

- The control is a `nav` landmark with `aria-label`; the default label is localized.
- Pages use an ordered list and native `<button>` elements.
- The current page has `aria-current="page"`.
- Previous and next buttons are disabled at the limits and have localized accessible names.
- Controls meet the 44 × 44 minimum target size through `--lm-pagination-size`.
- Uses `Highlight`/`HighlightText` in `forced-colors`.
- The nav label and previous/next accessible names are localized through `msg()`
  (`Paginación`, `Página anterior`, `Página siguiente` in Spanish) and update with
  the locale.
- The control list wraps with logical gaps, keeping 44px targets inside narrow
  mobile and RTL containers; disabled and ellipsis states remain readable.
- Forced-colors mode also maps focus to `Highlight`, disabled controls to
  `GrayText` and ellipses to `CanvasText`. There are no animations or
  transitions, so reduced motion needs no override.

## Related

- [Breadcrumb](./breadcrumb.md)
- [Button](./button.md)
- [Accessibility](../accessibility.md)
