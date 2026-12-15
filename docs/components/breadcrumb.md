# Breadcrumb

Status: **beta**.

`<lm-breadcrumb>` is a navigation trail for the current page position. It
renders a labelled navigation landmark and coordinates `lm-breadcrumb-item`
children: first-step separator, default separator and automatic current page.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/breadcrumb';
```

## Examples

Auto-current marks the last step:

```html
<lm-breadcrumb>
  <lm-breadcrumb-item href="/">Home</lm-breadcrumb-item>
  <lm-breadcrumb-item href="/library">Library</lm-breadcrumb-item>
  <lm-breadcrumb-item>Data</lm-breadcrumb-item>
</lm-breadcrumb>
```

Explicit current and parent separator:

```html
<lm-breadcrumb separator="/">
  <lm-breadcrumb-item href="/">Home</lm-breadcrumb-item>
  <lm-breadcrumb-item current>Data</lm-breadcrumb-item>
</lm-breadcrumb>
```

Per-item override:

```html
<lm-breadcrumb separator="/">
  <lm-breadcrumb-item href="/">Home</lm-breadcrumb-item>
  <lm-breadcrumb-item href="/library" separator="·">Library</lm-breadcrumb-item>
  <lm-breadcrumb-item>Data</lm-breadcrumb-item>
</lm-breadcrumb>
```

## API

### Attributes and properties

| Element              | Attribute      | Property      | Type      | Default | Description                      |
| -------------------- | -------------- | ------------- | --------- | ------- | -------------------------------- |
| `lm-breadcrumb`      | `label`        | `label`       | `string`  | `""`    | Accessible landmark name         |
| `lm-breadcrumb`      | `separator`    | `separator`   | `string`  | `"›"`   | Default separator for items      |
| `lm-breadcrumb`      | `auto-current` | `autoCurrent` | `boolean` | `true`  | Marks the last item as current   |
| `lm-breadcrumb-item` | `href`         | `href`        | `string`  | `""`    | Destination for an ancestor step |
| `lm-breadcrumb-item` | `current`      | `current`     | `boolean` | `false` | Marks the current page           |
| `lm-breadcrumb-item` | `separator`    | `separator`   | `string`  | `"›"`   | Separator override               |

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
- `auto-current` marks the last step with `aria-current="page"`; an explicit `current` wins.
- Separators are `aria-hidden` and the first one is hidden automatically.
- Links keep native focus behavior and a visible focus ring.
- The default nav label is localized through `msg()` (`Migas de pan` in Spanish)
  and updates when the locale changes; step labels come from the application.
- The trail wraps with logical gaps, and long labels use `overflow-wrap:
anywhere` so narrow and RTL layouts stay inside the viewport.
- Forced-colors mode maps links, current text and focus to `LinkText`,
  `CanvasText` and `Highlight`. The component has no animations or transitions,
  so reduced motion needs no override.

## Related

- [Pagination](./pagination.md)
- [Button](./button.md)
- [Accessibility](../accessibility.md)
