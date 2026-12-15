# Bitmap editor

Status: **experimental**.

`<lm-bitmap-editor>` is a pixel-level raster editor built on the shared editor
shell. It loads a bitmap into a canvas and provides brush/eraser tools, pixel
effects, undo/redo/reset and file open/save. Unlike [`lm-image-editor`](./image-editor.md),
which stores a non-destructive transform document, this element mutates canvas
pixels and exports a PNG.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '@lumbre-ui/components/bitmap-editor';
```

## Examples

```html
<lm-bitmap-editor alt="Team photo" src="/media/team.png"></lm-bitmap-editor>
```

```ts
const editor = document.querySelector('lm-bitmap-editor');
editor.addEventListener('lm-save', (event) => {
  // Prevent the built-in download and upload event.detail.blob instead.
  event.preventDefault();
  upload(event.detail.blob);
});
```

## Tools and effects

- Brush and eraser with color and size controls.
- Effects: grayscale, sepia, invert and 3×3 blur.
- Undo, redo and reset to the original loaded bitmap (20-step history).
- Open an image file from disk; Save emits `lm-save` with a PNG `Blob` and
  downloads it unless the event is prevented (or Ctrl/Cmd+S is pressed).

## API

| Attribute     | Property      | Type              | Default      | Description                       |
| ------------- | ------------- | ----------------- | ------------ | --------------------------------- |
| `src`         | `src`         | `string`          | `""`         | Image URL or data/blob URL        |
| `alt`         | `alt`         | `string`          | `""`         | Canvas accessible name            |
| `crossorigin` | `crossOrigin` | `string`          | `""`         | CORS mode for cross-origin images |
| `filename`    | `filename`    | `string`          | `bitmap.png` | Download file name                |
| `brush-size`  | `brushSize`   | `number`          | `12`         | Brush diameter in image pixels    |
| `color`       | `color`       | `string`          | `#4666e0`    | Brush color                       |
| `tool`        | `tool`        | `brush \| eraser` | `brush`      | Active drawing tool               |

Methods: `loadSource(src)`, `applyEffect(effect)`, `undo()`, `redo()`,
`reset()`, `toDataUrl(type?, quality?)`, `toBlob(type?, quality?)`.

Parts: `surface`, `toolbar`, `brush`, `eraser`, `color`, `size`, `grayscale`,
`sepia`, `invert`, `blur`, `undo`, `redo`, `reset`, `open`, `save`,
`file-input`, `stage`, `canvas`, `empty`, `status-info`.

CSS custom properties: `--lm-bitmap-bg`, `--lm-bitmap-border`,
`--lm-bitmap-checker-a`, `--lm-bitmap-checker-b`.

Events:

- `lm-input` / `lm-change` — after a stroke, effect or history change.
- `lm-load` — `{ src, width, height }`.
- `lm-save` — `{ blob, width, height }`; cancelable to skip the download.

The entry also exports `applyBitmapEffect(pixels, width, height, effect)` as a
pure RGBA buffer helper.

## Accessibility and security

- Toolbar controls are native keyboard-operable buttons, a color input and
  range inputs with accessible names; touch targets are 44px.
- `isSafeImageSource` rejects active schemes before loading an image.
- Empty, unsafe and load-error states are visible; errors use `role="alert"`.
- Responsive toolbar wraps through container queries; RTL and `forced-colors`
  are covered; loading uses the editor shell status overlay.
- The canvas has a localized accessible name; pixel drawing itself is a
  pointer interaction, while all effects, files and history are keyboard
  reachable.
- Toolbar groups, tool/effect/file labels, empty/error states, loading text and
  the status row are localized through `msg()` (`Pincel`, `Borrador`, `Efectos`,
  `Lienzo de mapa de bits` in Spanish) and update when the active locale changes.
- Logical padding/borders and container queries keep the toolbar wrapped in RTL
  and narrow layouts; disabled/readonly states disable editing controls while
  keeping the canvas visible.
- `prefers-reduced-motion` slows the editor-shell spinner, and forced-colors mode
  maps toolbar/canvas borders and editor chrome to `CanvasText`/`Highlight`.
  File open/save and effect/history shortcuts remain keyboard operable.

## Related

- [Image editor](./image-editor.md)
- [Image preview](./image-preview.md)
- [ADR 0014](../adr/0014-bitmap-editor.md)
