# Image preview

Status: **experimental**.

`<lm-image-preview>` shows an image over a transparency checkerboard and lists
its metadata (name, dimensions, format and byte size). It is used by
`lm-svg-editor` for its lateral preview panel and is also available standalone
for galleries, uploads and inspectors.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '@lumbre-ui/components/image-preview';
```

## Examples

```html
<lm-image-preview
  name="logo.svg"
  alt="Company logo"
  type="image/svg+xml"
  src="/media/logo.svg"
></lm-image-preview>
```

```ts
const preview = document.querySelector('lm-image-preview');
preview.width = 512;
preview.height = 512;
preview.size = 2048;
```

## API

| Attribute      | Property       | Type      | Default | Description                                       |
| -------------- | -------------- | --------- | ------- | ------------------------------------------------- |
| `src`          | `src`          | `string`  | `""`    | Image URL or data/blob URL                        |
| `alt`          | `alt`          | `string`  | `""`    | Alternative text                                  |
| `name`         | `name`         | `string`  | `""`    | File or asset name shown in metadata              |
| `type`         | `type`         | `string`  | `""`    | MIME type; inferred from data URLs when omitted   |
| `size`         | `size`         | `number`  | `0`     | Byte size; inferred from data URLs when omitted   |
| `width`        | `width`        | `number`  | `0`     | Explicit width; image natural width fills it in   |
| `height`       | `height`       | `number`  | `0`     | Explicit height; image natural height fills it in |
| `checkerboard` | `checkerboard` | `boolean` | `true`  | Shows the transparency checkerboard               |

Parts: `base`, `frame`, `image`, `empty`, `metadata`.

CSS custom properties: `--lm-image-preview-bg`,
`--lm-image-preview-checker-a`, `--lm-image-preview-checker-b`,
`--lm-image-preview-border`, `--lm-image-preview-radius`.

## Accessibility and security

- The image uses `alt` or the localized fallback; metadata is a definition list
  with a localized accessible name.
- Empty, unsafe and load-error states are visible messages; errors use
  `role="alert"`.
- Active URL schemes (`javascript:`, `vbscript:`, `data:text/html`) are rejected
  before reaching `<img src>`.
- Natural dimensions are measured after load; explicit props keep SSR output
  deterministic.
- `forced-colors` keeps the frame visible with `CanvasText` and a solid
  `Canvas` background.
- Metadata labels, the empty-state message and the fallback alt text are
  localized through `msg()` (`Metadatos de imagen`, `Sin imagen`, `Vista previa
de imagen` in Spanish) and update with locale changes.
- The metadata grid collapses to one column through a container query, the
  frame scrolls internally and the figure stays within narrow RTL/LTR viewports.
- The component adds no animations or transitions, so reduced motion needs no
  override.

## Related

- [SVG editor](./svg-editor.md)
- [Image editor](./image-editor.md)
