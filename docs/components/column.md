# Column

Status: **beta**.

`<lm-column>` lays out its children in a vertical column with a token-based gap. It is a layout primitive: it adds no semantics, so use a semantic wrapper when the group needs a heading or landmark.

It declares `container-type: inline-size`, so descendants can adjust themselves with container queries instead of media queries. Set `container="none"` to opt out when the host is a flex item that must size to its content.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/column';
```

## Examples

```html
<lm-column gap="md">
  <h2>Account</h2>
  <p>Update your profile details.</p>
  <lm-button>Save</lm-button>
</lm-column>
```

```html
<lm-column gap="lg" align="start">
  <lm-input label="Name"></lm-input>
  <lm-input label="Email" type="email"></lm-input>
</lm-column>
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

| Slot        | Description    |
| ----------- | -------------- |
| _(default)_ | Column content |

### CSS custom properties

| Property          | Description                             |
| ----------------- | --------------------------------------- |
| `--lm-column-gap` | Space between children. Overrides `gap` |

## Responsive behavior

The host is a size container. Match the layout to its own width rather than the viewport:

```css
lm-column {
  container-type: inline-size;
}

@container (min-width: 40rem) {
  lm-column > * {
    max-inline-size: 32rem;
  }
}
```

### Size containment

`container-type: inline-size` applies inline-size containment, so the host has no intrinsic inline size. Inside a row flex container (for example a toolbar) give it `flex: 1 1 auto` or an explicit inline size. If it must shrink-wrap its content, opt out:

```html
<lm-column container="none">…</lm-column>
```

## Accessibility

- The element is presentational and keeps the semantics of its children.
- Do not use it to replace lists, landmarks or headings.
- Gap and alignment are visual only; reading order follows the DOM.
- Flex layout and logical inline sizing mirror in RTL and fill narrow mobile
  containers; the host adds no focus stop or role.
- The primitive adds no colors, animations or transitions and no built-in copy,
  so forced-colors and reduced-motion need no overrides and locale changes do
  not affect layout.

## Related

- [Row](./row.md)
- [Grid](./grid.md)
- [Responsive](../responsive.md)
