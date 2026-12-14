# SVG editor

Status: **experimental**.

`<lm-svg-editor>` edits SVG source with a live, sanitized preview. It reuses
the editor shell chrome (`header`, `toolbar`, `actions`, `status` slots,
`readonly`, `loading`, `error` and `dirty`). The host persists on `lm-save`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '@lumbre-ui/components/svg-editor';
```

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

Parts: `surface`, `source`, `preview`, `preview-image`, `preview-empty` plus
the shared editor shell parts.

Events: `lm-input` / `lm-change` (`{ value }`), `lm-save` (`{ value }`).

Exports `sanitizeSvgMarkup(markup)` and `svgDataUrl(markup)` for applications
that need the same allowlist outside the element.

## Accessibility and security

- The textarea has a localized accessible name; the preview `<img>` carries
  `label` as its alternative text.
- The sanitizer uses an allowlist: it strips `script`, `foreignObject`,
  animations, inline styles, event handlers, external `href`/`xlink:href` and
  external `url(...)` references. Safe shapes, text, gradients, masks and
  internal `#id` references remain.
- The preview is rendered as an image data URL, never as raw HTML or
  `innerHTML`, and the sanitizer is DOM-free so SSR stays deterministic.
- Shared editor shell shell provides focus rings, loading/error roles and
  reduced-motion handling.

## Related

- [Vector editor](./vector-editor.md)
- [Editor](./editor.md)
- [Code editor](./code-editor.md)
