# File preview

Status: **experimental**.

`<lm-file-preview>` renders a preview for a local `File` and falls back to
`<lm-file-icon>` when no renderer can handle it. It is presentational: it never
uploads anything, and the object URLs and text reads it needs are created,
cached and revoked by the component.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/file-preview';
```

## Examples

Image preview:

```html
<lm-file-preview id="preview" alt="Selected profile photo"></lm-file-preview>
<script type="module">
  const preview = document.querySelector('#preview');
  input.addEventListener('change', () => {
    preview.file = input.files?.[0] ?? null;
  });
</script>
```

Bounded text preview:

```html
<lm-file-preview max-text-length="4000"></lm-file-preview>
```

Explicit renderer:

```html
<lm-file-preview renderer="icon"></lm-file-preview>
```

Fallback surface size:

```html
<lm-file-preview style="block-size: 16rem"></lm-file-preview>
```

React:

```tsx
<FilePreview
  file={selectedFile}
  alt={selectedFile ? `Preview of ${selectedFile.name}` : undefined}
  maxTextLength={4000}
  style={{ blockSize: '16rem' }}
/>
```

## API

### Attributes and properties

| Attribute         | Property        | Type                    | Default | Description                                          |
| ----------------- | --------------- | ----------------------- | ------- | ---------------------------------------------------- |
| `file`            | `file`          | `File \| null`          | `null`  | File to preview (property only)                      |
| `name`            | `name`          | `string`                | `""`    | Display name override; falls back to `file.name`     |
| `alt`             | `alt`           | `string`                | `""`    | Accessible description for media and the icon        |
| `renderer`        | `renderer`      | `string`                | `""`    | Explicit renderer id; skips automatic selection      |
| `renderers`       | `renderers`     | `FilePreviewRenderer[]` | `[]`    | Instance renderers, tried before the global registry |
| `max-text-length` | `maxTextLength` | `number`                | `20000` | Maximum bytes read by the text renderer              |

### Renderers

A renderer is an object with this contract:

```ts
interface FilePreviewRenderer {
  id: string;
  priority?: number;
  test(file: File, name: string): boolean;
  render(
    context: FilePreviewRenderContext,
  ): FilePreviewRenderResult | Promise<FilePreviewRenderResult>;
}
```

`priority` defaults to `0`; higher values are tried first in the global
registry. The render result can be a Lit template, a DOM node, text, a number or
a promise of any of those.

The context exposes:

| Member          | Description                                                |
| --------------- | ---------------------------------------------------------- |
| `file`          | File being previewed.                                      |
| `name`          | Display name, falling back to `file.name`.                 |
| `alt`           | Accessible description, falling back to `name`.            |
| `maxTextLength` | Maximum bytes read by `readText()`.                        |
| `objectUrl()`   | Object URL created on demand and revoked by the host.      |
| `readText()`    | Text prefix read once and cached per file.                 |
| `fail()`        | Marks the preview unavailable and shows the icon fallback. |

Register a renderer globally:

```lit
import { html } from 'lit';
import { registerFilePreviewRenderer } from '@lumbre-ui/components/file-preview';

const dispose = registerFilePreviewRenderer({
  id: 'csv',
  priority: 10,
  test: (file) => file.name.endsWith('.csv'),
  render: (context) => html`<p>CSV preview for ${context.name}</p>`,
});
```

Or pass renderers to one instance:

```html
<lm-file-preview></lm-file-preview>
<script type="module">
  preview.renderers = [csvRenderer];
</script>
```

### Renderer selection

The host resolves the renderer in this order:

1. The `renderer` id, looked up in the instance, the global registry and the
   built-ins.
2. The first matching renderer in the instance `renderers` array.
3. The matching global renderer with the highest priority.
4. The built-in image, text, audio or video renderer.
5. The built-in icon fallback.

Built-in ids are `image`, `text`, `audio`, `video` and `icon`. Registering a
custom renderer with an existing id does not replace the built-in; use the
`renderer` attribute or a higher-priority global renderer instead.

## Parts

| Part       | Description                |
| ---------- | -------------------------- |
| `preview`  | The preview surface.       |
| `image`    | An image preview.          |
| `text`     | A text preview.            |
| `media`    | An audio or video preview. |
| `audio`    | An audio preview.          |
| `video`    | A video preview.           |
| `fallback` | The icon fallback wrapper. |
| `error`    | The unavailable message.   |

## CSS custom properties

| Property                     | Description                               |
| ---------------------------- | ----------------------------------------- |
| `--lm-file-preview-bg`       | Preview surface background.               |
| `--lm-file-preview-fg`       | Preview surface text color.               |
| `--lm-file-preview-radius`   | Preview surface radius.                   |
| `--lm-file-preview-min-size` | Minimum preview height.                   |
| `--lm-file-preview-padding`  | Padding around text and fallback content. |

The fallback icon scales uniformly to the preview area, including its extension
badge. Set the host `block-size` or `--lm-file-preview-min-size` to change the
available surface.

## Accessibility

- Image previews use `alt`, falling back to the file name.
- Audio and video previews have native controls and an accessible label.
- The textual preview keeps the file content selectable and scrollable.
- Renderer failures show the icon plus a visible “Preview unavailable” message
  with `role="alert"`; that message is localized through `msg()` and updates
  with locale changes.
- The preview surface fills its container and scales the fallback icon through
  container queries, keeping narrow and RTL layouts inside the viewport.
- Forced-colors mode gives the preview an outline and keeps fallback error text
  readable with `CanvasText`. The component adds no animations or transitions,
  so reduced motion needs no override.
- Audio/video previews keep native controls and accessible names; the text
  preview remains selectable and scrollable within the preview area.

## Resource lifecycle

- `objectUrl()` creates one URL per file and reuses it for that file.
- The URL is revoked when `file` changes or the component disconnects.
- `readText()` reads at most `max-text-length` bytes and caches the result.
- Changing `max-text-length` clears the cached text.
- A renderer that throws, rejects or calls `fail()` falls back to the icon.

## Related

- [File picker](./file-picker.md)
- [File icon](./file-icon.md)
- [Image preview](./image-preview.md)
- [API guidelines](../api-guidelines.md)
