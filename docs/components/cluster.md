# Cluster

Status: **beta**.

`<lm-cluster>` groups inline items in a wrapping row. Use it for toolbars, tag lists and groups of actions that should flow onto new lines when space runs out.

It declares `container-type: inline-size`, so descendants can adjust themselves with container queries instead of media queries. Set `container="none"` to opt out when the host is a flex item that must size to its content.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/cluster';
```

## Examples

```html
<lm-cluster gap="sm">
  <lm-button size="sm">Save</lm-button>
  <lm-button size="sm" variant="outline">Cancel</lm-button>
  <lm-button size="sm" variant="ghost">Reset</lm-button>
</lm-cluster>
```

```html
<lm-cluster gap="xs" justify="between" align="center">
  <strong>Filters</strong>
  <lm-cluster gap="xs">
    <lm-checkbox label="Open"></lm-checkbox>
    <lm-checkbox label="Archived"></lm-checkbox>
  </lm-cluster>
</lm-cluster>
```

## API

### Attributes and properties

| Attribute   | Property    | Type                                                    | Default       | Description                  |
| ----------- | ----------- | ------------------------------------------------------- | ------------- | ---------------------------- |
| `gap`       | `gap`       | `none \| xs \| sm \| md \| lg \| xl`                    | `md`          | Space between items and rows |
| `align`     | `align`     | `start \| center \| end \| stretch \| baseline`         | `center`      | Cross-axis alignment         |
| `justify`   | `justify`   | `start \| center \| end \| between \| around \| evenly` | `start`       | Main-axis distribution       |
| `container` | `container` | `inline-size \| none`                                   | `inline-size` | Size-container behavior      |

Unknown values fall back to the defaults.

### Slots

| Slot        | Description          |
| ----------- | -------------------- |
| _(default)_ | Items in the cluster |

### CSS custom properties

| Property           | Description                          |
| ------------------ | ------------------------------------ |
| `--lm-cluster-gap` | Space between items. Overrides `gap` |

## Responsive behavior

Items wrap automatically when the container is too narrow. The host is also a size container, so query it from an ancestor or target its children:

```css
.panel {
  container-type: inline-size;
}

@container (max-width: 30rem) {
  lm-cluster {
    justify-content: flex-start;
  }
}
```

`container-type: inline-size` applies inline-size containment, so the host has no intrinsic inline size. Inside a row flex container, give it `flex: 1 1 auto` or an explicit inline size. If it must shrink-wrap its content, set `container="none"`.

## Accessibility

- The element is presentational and keeps the semantics of its children.
- DOM order is reading order; wrapping never reorders items.
- Do not rely on color or spacing alone to convey grouping.

## Related

- [Stack](./stack.md)
- [Grid](./grid.md)
- [Responsive](../responsive.md)
