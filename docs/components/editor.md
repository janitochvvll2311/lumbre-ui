# Editor

Status: **experimental**.

`<lm-editor>` is a thin host for a custom editing surface. It provides the
chrome, state and save intent without owning a value or an engine. Use it to
embed Monaco, CodeMirror, a canvas or any other surface. For text and code use
[Code editor](./code-editor.md); the two elements share the same shell.

The host never reads, serializes or persists content. The application mounts the
surface, updates `dirty`, and writes on `lm-save`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/editor';
```

## Examples

Custom engine:

```html
<lm-editor label="Source editor" dirty>
  <strong slot="header">main.ts</strong>
  <div slot="toolbar">
    <button type="button">Format</button>
  </div>
  <div slot="surface" id="engine"></div>
  <span slot="status">Ln 1, Col 1</span>
  <button slot="actions" type="button">Save</button>
</lm-editor>
```

The application mounts the engine and updates state:

```ts
const editor = document.querySelector('lm-editor');
const engine = document.querySelector('#engine');

// Mount your engine inside `engine`.
editor.dirty = true;
editor.addEventListener('lm-save', () => {
  // Persist the engine value here.
  editor.dirty = false;
});
```

Loading and errors:

```html
<lm-editor label="Source editor" loading></lm-editor>
<lm-editor label="Source editor" error="The engine could not start."></lm-editor>
```

Read-only and dirty states:

```html
<lm-editor label="Preview" readonly></lm-editor> <lm-editor label="Source editor" dirty></lm-editor>
```

## API

### Attributes and properties

| Attribute  | Property       | Type      | Default | Description                                |
| ---------- | -------------- | --------- | ------- | ------------------------------------------ |
| `label`    | `label`        | `string`  | `""`    | Accessible name for the editor region      |
| `readonly` | `readonly`     | `boolean` | `false` | Prevents editing while keeping the content |
| `dirty`    | `dirty`        | `boolean` | `false` | Marks unsaved changes                      |
| `loading`  | `loading`      | `boolean` | `false` | Shows the loading overlay                  |
| `error`    | `error`        | `string`  | `""`    | Error message shown below the surface      |
| —          | `saveShortcut` | `boolean` | `true`  | Whether Ctrl/Cmd+S emits `lm-save`         |

### Slots

| Slot      | Description                                       |
| --------- | ------------------------------------------------- |
| `header`  | Optional title or heading content                 |
| `toolbar` | Optional actions above the surface                |
| `surface` | The custom editing surface                        |
| `status`  | Optional status text                              |
| `actions` | Optional actions aligned to the end of the header |

Empty header, toolbar and status rows are hidden.

### Parts

| Part      | Description               |
| --------- | ------------------------- |
| `base`    | Editor and chrome wrapper |
| `header`  | Header row                |
| `toolbar` | Toolbar row               |
| `surface` | Editing surface           |
| `loading` | Loading overlay           |
| `message` | Error message             |
| `status`  | Status row                |

### Events

- `lm-save` fires on Ctrl/Cmd+S when `saveShortcut` is enabled. The host does
  not persist anything.

### CSS custom properties

| Property                 | Description           |
| ------------------------ | --------------------- |
| `--lm-editor-bg`         | Editor background     |
| `--lm-editor-fg`         | Editor text color     |
| `--lm-editor-border`     | Border color          |
| `--lm-editor-radius`     | Corner radius         |
| `--lm-editor-font`       | Font family           |
| `--lm-editor-min-block`  | Minimum editor height |
| `--lm-editor-header-bg`  | Header background     |
| `--lm-editor-toolbar-bg` | Toolbar background    |
| `--lm-editor-status-bg`  | Status background     |
| `--lm-editor-status-fg`  | Status text color     |
| `--lm-editor-padding`    | Surface padding       |

## Accessibility

- The host is a labelled group when `label` is set.
- The save shortcut only runs while focus is inside the editor.
- Loading is announced through a status region.
- Error messages use `role="alert"`.
- The surface is provided by the application and must carry its own accessible
  name and keyboard behavior.
- Loading text is localized through `msg()` (`Cargando` in Spanish) and updates
  with the locale; error messages use `role="alert"`.
- Header, toolbar, status and action layout use logical padding and inline
  margins, filling narrow and RTL containers without overflow.
- `prefers-reduced-motion` slows the loading spinner, and forced-colors mode maps
  borders and spinner to `CanvasText`/`Highlight`. The shell adds no other copy
  or animation.

## Related

- [Code editor](./code-editor.md)
- [Agnostic content components](../agnostic-content.md)
- [API guidelines](../api-guidelines.md)
