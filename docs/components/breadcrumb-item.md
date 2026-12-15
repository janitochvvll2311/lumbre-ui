# Breadcrumb item

Status: **beta**.

`<lm-breadcrumb-item>` is one step of an [`lm-breadcrumb`](./breadcrumb.md) trail. Use `href` for a navigable ancestor or `current` for the page the user is on.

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

Custom separator:

```html
<lm-breadcrumb separator="/">
  <lm-breadcrumb-item href="/">Home</lm-breadcrumb-item>
  <lm-breadcrumb-item current>Reports</lm-breadcrumb-item>
</lm-breadcrumb>
```

## API

### Attributes and properties

| Attribute   | Property    | Type      | Default | Description                                           |
| ----------- | ----------- | --------- | ------- | ----------------------------------------------------- |
| `href`      | `href`      | `string`  | `""`    | Destination for an ancestor step                      |
| `current`   | `current`   | `boolean` | `false` | Marks the step as the current page                    |
| `first`     | `first`     | `boolean` | `false` | Whether this is the first step; managed by the parent |
| `separator` | `separator` | `string`  | `"›"`   | Separator rendered before the step                    |

### Slots

| Slot        | Description |
| ----------- | ----------- |
| _(default)_ | Step label  |

### Parts

| Part        | Description                                   |
| ----------- | --------------------------------------------- |
| `link`      | The link, current-page label or plain wrapper |
| `separator` | The separator before the step                 |

### CSS custom properties

- `--lm-breadcrumb-current-color`
- `--lm-breadcrumb-link-color`
- `--lm-breadcrumb-separator-color`

## Accessibility

- The parent `lm-breadcrumb` provides the `nav` landmark and ordered list.
- Ancestor steps render native links; the current step exposes `aria-current="page"`.
- The first step hides its separator automatically.

## Related

- [Breadcrumb](./breadcrumb.md)
- [API guidelines](../api-guidelines.md)
