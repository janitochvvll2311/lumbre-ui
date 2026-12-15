# Spinner

Status: **beta**.

`<lm-spinner>` is an accessible loading indicator with `role="status"`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/spinner';
```

## Examples

```html
<lm-spinner></lm-spinner>
<lm-spinner size="sm" label="Loading accounts"></lm-spinner>
<lm-spinner size="lg"></lm-spinner>
```

## API

### Attributes and properties

| Attribute | Property | Type             | Default | Description                                                      |
| --------- | -------- | ---------------- | ------- | ---------------------------------------------------------------- |
| `size`    | `size`   | `sm \| md \| lg` | `md`    | Spinner size                                                     |
| `label`   | `label`  | `string`         | `""`    | Accessible status message; falls back to the localized “Loading” |

### Parts

| Part   | Description          |
| ------ | -------------------- |
| `base` | The spinning element |

### CSS custom properties

| Property            | Description      |
| ------------------- | ---------------- |
| `--lm-spinner-size` | Width and height |

## Accessibility

- The internal element has `role="status"` and an `aria-label`.
- Provide a specific label when the context is not obvious.
- Animation stops (static ring) with `prefers-reduced-motion`.
- The spinner is not focusable; the surrounding control or region announces loading.
- Uses `CanvasText` in `forced-colors`.

## Related

- [Button](./button.md)
- [Accessibility](../accessibility.md)
