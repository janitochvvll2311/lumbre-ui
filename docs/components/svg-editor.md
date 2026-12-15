# SVG editor

Status: **experimental**.

`<lm-svg-editor>` composes `lm-code-editor` (XML/SVG editing with line numbers
and highlighting) with a lateral `lm-image-preview` panel. It reuses the editor
shell chrome (`header`, `toolbar`, `actions`, `status` slots, `readonly`,
`loading`, `error` and `dirty`). The preview shows transparency and metadata;
the source is sanitized before rendering. The host persists on `lm-save`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '@lumbre-ui/components/svg-editor';
```

## Examples

```html
<lm-svg-editor label="Icon source">
  <span slot="header">Icon.svg</span>
</lm-svg-editor>
```

```ts
const editor = document.querySelector('lm-svg-editor');
editor.value = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /></svg>';
editor.addEventListener('lm-save', (event) => {
  persist(event.detail.value);
  editor.dirty = false;
});
```

## API

| Attribute  | Property   | Type      | Default | Description                          |
| ---------- | ---------- | --------- | ------- | ------------------------------------ |
| —          | `value`    | `string`  | `""`    | SVG source markup                    |
| `label`    | `label`    | `string`  | `""`    | Accessible name and preview alt text |
| `readonly` | `readonly` | `boolean` | `false` | Prevents editing                     |
| `dirty`    | `dirty`    | `boolean` | `false` | Unsaved changes indicator            |
| `loading`  | `loading`  | `boolean` | `false` | Shows the loading overlay            |
| `error`    | `error`    | `string`  | `""`    | Error message below the surface      |

Parts: `surface` (split workspace), `source` (composed code editor wrapper),
`preview` (lateral image-preview wrapper) plus the shared editor shell, code
editor and image preview parts.

Events: `lm-input` / `lm-change` (`{ value }`), `lm-save` (`{ value }`).

Exports `sanitizeSvgMarkup(markup)` and `svgDataUrl(markup)` for applications
that need the same allowlist outside the element.

## Accessibility and security

- The composed `lm-code-editor` provides line numbers, keyboard editing and an
  accessible textarea; the preview `lm-image-preview` carries `label` as alt
  text and shows dimensions, format and size metadata.
- The sanitizer uses an allowlist: it strips `script`, `foreignObject`,
  animations, inline styles, event handlers, external `href`/`xlink:href` and
  external `url(...)` references. Safe shapes, text, gradients, masks and
  internal `#id` references remain.
- The preview is rendered as an image data URL, never as raw HTML or
  `innerHTML`, and the sanitizer is DOM-free so SSR stays deterministic.
- The preview fallback alt (`Vista previa SVG` in Spanish), editor labels and
  metadata are localized through `msg()` and update with the locale.
- Shared editor shell provides focus rings, loading/error roles, localized
  loading text and reduced-motion handling.
- The split workspace uses a container query to stack panes on narrow
  containers, logical borders for RTL, and forced-colors borders for the editor
  and preview panes (shared shell and preview frame map to
  `CanvasText`/`Highlight`).

## Related

- [Vector editor](./vector-editor.md)
- [Editor](./editor.md)
- [Code editor](./code-editor.md)
