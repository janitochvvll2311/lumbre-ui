# Breadcrumb

Status: **beta**.

`<lm-breadcrumb>` is a navigation trail for the current page position. It renders a labelled navigation landmark and takes `lm-breadcrumb-item` children.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/breadcrumb';
```

## Examples

```html
<lm-breadcrumb>
  <lm-breadcrumb-item href="/">Home</lm-breadcrumb-item>
  <lm-breadcrumb-item href="/library">Library</lm-breadcrumb-item>
  <lm-breadcrumb-item current>Data</lm-breadcrumb-item>
</lm-breadcrumb>
```

Custom separator on one step:

```html
<lm-breadcrumb>
  <lm-breadcrumb-item href="/" separator="/">Home</lm-breadcrumb-item>
  <lm-breadcrumb-item current separator="/">Data</lm-breadcrumb-item>
</lm-breadcrumb>
```

## API

### Attributes and properties

| Element              | Attribute   | Property    | Type      | Default | Description                      |
| -------------------- | ----------- | ----------- | --------- | ------- | -------------------------------- |
| `lm-breadcrumb`      | `label`     | `label`     | `string`  | `""`    | Accessible landmark name         |
| `lm-breadcrumb-item` | `href`      | `href`      | `string`  | `""`    | Destination for an ancestor step |
| `lm-breadcrumb-item` | `current`   | `current`   | `boolean` | `false` | Marks the current page           |
| `lm-breadcrumb-item` | `separator` | `separator` | `string`  | `"›"`   | Separator preceding the step     |

`lm-breadcrumb-item` without `href` or `current` renders plain text.

### Slots

| Element              | Slot | Description                |
| -------------------- | ---- | -------------------------- |
| `lm-breadcrumb`      | —    | `lm-breadcrumb-item` steps |
| `lm-breadcrumb-item` | —    | Step label                 |

### Parts

| Element              | Part        | Description                   |
| -------------------- | ----------- | ----------------------------- |
| `lm-breadcrumb`      | `nav`       | The navigation landmark       |
| `lm-breadcrumb`      | `list`      | The list wrapper              |
| `lm-breadcrumb-item` | `separator` | The separator before the step |
| `lm-breadcrumb-item` | `link`      | Link, current label or text   |

### CSS custom properties

| Property                          | Description         |
| --------------------------------- | ------------------- |
| `--lm-breadcrumb-gap`             | Space between items |
| `--lm-breadcrumb-separator-color` | Separator color     |
| `--lm-breadcrumb-link-color`      | Link color          |
| `--lm-breadcrumb-current-color`   | Current page color  |

## Accessibility

- The container is a `nav` landmark with `aria-label`; the default label is localized.
- The trail uses list semantics: `role="list"` on the container and `role="listitem"` on each item.
- The current step uses `aria-current="page"` and is not a link.
- Separators are `aria-hidden` and the first one is hidden automatically.
- Links keep native focus behavior and a visible focus ring.

## Related

- [Pagination](./pagination.md)
- [Button](./button.md)
- [Accessibility](../accessibility.md)
