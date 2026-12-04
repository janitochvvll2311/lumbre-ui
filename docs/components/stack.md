# Stack

Status: **beta**.

`<lm-stack>` stacks its children vertically with a token-based gap. It is a layout primitive: it adds no semantics, so use a semantic wrapper when the group needs a heading or landmark.

It declares `container-type: inline-size`, so descendants can adjust themselves with container queries instead of media queries. Set `container="none"` to opt out when the host is a flex item that must size to its content.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/stack';
```

## Examples

```html
<lm-stack gap="md">
  <h2>Account</h2>
  <p>Update your profile details.</p>
  <lm-button>Save</lm-button>
</lm-stack>
```

```html
<lm-stack gap="lg" align="start">
  <lm-input label="Name"></lm-input>
  <lm-input label="Email" type="email"></lm-input>
</lm-stack>
```

## API

### Attributes and properties

| Attribute   | Property    | Type                                                    | Default       | Description             |
| ----------- | ----------- | ------------------------------------------------------- | ------------- | ----------------------- |
| `gap`       | `gap`       | `none \| xs \| sm \| md \| lg \| xl`                    | `md`          | Space between children  |
| `align`     | `align`     | `start \| center \| end \| stretch \| baseline`         | `stretch`     | Cross-axis alignment    |
| `justify`   | `justify`   | `start \| center \| end \| between \| around \| evenly` | `start`       | Main-axis distribution  |
| `container` | `container` | `inline-size \| none`                                   | `inline-size` | Size-container behavior |

Unknown values fall back to the defaults.

### Slots

| Slot        | Description     |
| ----------- | --------------- |
| _(default)_ | Stacked content |

### CSS custom properties

| Property         | Description                             |
| ---------------- | --------------------------------------- |
| `--lm-stack-gap` | Space between children. Overrides `gap` |

## Responsive behavior

The host is a size container. Match the layout to its own width rather than the viewport:

```css
lm-stack {
  container-type: inline-size;
}

@container (min-width: 40rem) {
  lm-stack > * {
    max-inline-size: 32rem;
  }
}
```

### Size containment

`container-type: inline-size` applies inline-size containment, so the host has no intrinsic inline size. Inside a row flex container (for example a toolbar) give it `flex: 1 1 auto` or an explicit inline size. If it must shrink-wrap its content, opt out:

```html
<lm-stack container="none">…</lm-stack>
```

## Accessibility

- The element is presentational and keeps the semantics of its children.
- Do not use it to replace lists, landmarks or headings.
- Gap and alignment are visual only; reading order follows the DOM.

## Related

- [Cluster](./cluster.md)
- [Grid](./grid.md)
- [Responsive](../responsive.md)
