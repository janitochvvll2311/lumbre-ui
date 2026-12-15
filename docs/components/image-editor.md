# Image editor

Status: **experimental**.

`<lm-image-editor>` edits a plain JSON image document built on the shared editor
shell. It supports rotation, flipping, zoom, crop presets, brightness, contrast
and saturation adjustments. It owns no image loading or persistence: the host
provides a safe source and saves the document on `lm-save`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '@lumbre-ui/components/image-editor';
```

## Examples

```html
<lm-image-editor label="Photo editor"></lm-image-editor>
```

```ts
const editor = document.querySelector('lm-image-editor');
editor.value = { src: '/media/team.png', alt: 'Team photo' };
editor.addEventListener('lm-save', (event) => {
  persist(event.detail.value);
  editor.dirty = false;
});
```

## Document model

```ts
interface ImageEditorDocument {
  src: string;
  alt?: string;
  rotation?: number; // 0–359 clockwise
  flipX?: boolean;
  flipY?: boolean;
  zoom?: number; // 1–3
  crop?: { x: number; y: number; width: number; height: number }; // normalized 0–1
  adjustments?: { brightness: number; contrast: number; saturation: number }; // 0–200
}
```

The entry exports pure helpers: `createImageDocument`, `normalizeImageDocument`,
`normalizeCrop`, `normalizeAdjustments`, `normalizeRotation`,
`isSafeImageSource`, `cropPresetKey` and `CROP_PRESETS`. `cropPresetKey`
returns the matching preset key, or `custom` for other crop rectangles.

## API

| Attribute  | Property   | Type                  | Default | Description                     |
| ---------- | ---------- | --------------------- | ------- | ------------------------------- |
| —          | `value`    | `ImageEditorDocument` | empty   | Current editing document        |
| `label`    | `label`    | `string`              | `""`    | Accessible name and preview alt |
| `readonly` | `readonly` | `boolean`             | `false` | Prevents edits                  |
| `dirty`    | `dirty`    | `boolean`             | `false` | Unsaved changes indicator       |
| `loading`  | `loading`  | `boolean`             | `false` | Shows the loading overlay       |
| `error`    | `error`    | `string`              | `""`    | Error message below the surface |

Methods: `rotate(delta)`, `flip('x' | 'y')`, `setCrop(presetOrCrop)`,
`setAdjustment(name, value)`, `reset()`.

Parts: `surface`, `tools`, `rotate-left`, `rotate-right`, `flip-horizontal`,
`flip-vertical`, `reset`, `stage`, `image`, `empty`, `panel`, `crop`, `zoom`,
`brightness`, `contrast`, `saturation` plus shared editor shell parts.

CSS custom properties: `--lm-image-bg`, `--lm-image-fg`.

Events: `lm-input` / `lm-change` (`{ value }`; both fire when an edit applies,
including slider input), `lm-save` (`{ value }`).

## Accessibility and security

- All tools are labeled buttons and labeled range/select controls in the tab
  order; `readonly` disables editing controls while keeping the preview.
- Empty, unsafe and load-error states are visible messages; safety and load
  errors use `role="alert"`.
- `isSafeImageSource` rejects `javascript:`, `vbscript:` and `data:text/html`
  sources before they reach `<img src>`.
- Layout uses container queries and logical properties for RTL; motion respects
  `prefers-reduced-motion`; `forced-colors` keeps controls visible.
- The preview is rendered with Lit attributes only, never `innerHTML`.
- All tool labels, adjustment names, crop presets, empty/error states and
  loading text are localized through `msg()` (`Girar a la izquierda`, `Ajustes`,
  `Brillo` in Spanish) and update when the locale changes.
- `readonly` disables editing controls while keeping the preview; empty, unsafe
  and load-error states are visible and errors use `role="alert"`.
- Container queries collapse the workspace to a single column on narrow
  containers, logical borders keep RTL correct, and controls meet the touch
  target.
- `prefers-reduced-motion` removes the preview transform transition;
  forced-colors mode maps tools, selectors, panel and shell borders/spinner to
  `CanvasText`/`Highlight`.

## Related

- [Vector editor](./vector-editor.md)
- [SVG editor](./svg-editor.md)
- [ADR 0013](../adr/0013-image-editor.md)
