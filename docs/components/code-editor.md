# Code editor

Status: **experimental**.

`<lm-code-editor>` is a text and code editor with a built-in textarea engine.
It renders a highlighted overlay when a highlighter is registered; otherwise it
stays a plain textarea with an optional line-number gutter. External engines are
provided by the application through adapters.

The component is presentational: it never persists anything. It emits
`lm-save` and the application writes the value, then clears `dirty`. It shares
the chrome and state with [Editor](./editor.md).

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/code-editor';
```

Highlighters are opt-in and shared with `lm-code`:

```ts
import { registerCodeHighlighter } from '@lumbre-ui/components/code';
import { typescriptHighlighter } from '@lumbre-ui/components/code/highlighters';

registerCodeHighlighter(typescriptHighlighter);
```

## Examples

Basic editor:

```html
<lm-code-editor language="ts" line-numbers label="main.ts"></lm-code-editor>
<script type="module">
  const editor = document.querySelector('lm-code-editor');
  editor.value = `const answer = 42;`;
  editor.addEventListener('lm-save', () => {
    // Persist editor.value, then clear the dirty state.
    editor.dirty = false;
  });
</script>
```

Language from the file name:

```html
<lm-code-editor name="src/main.ts" line-numbers></lm-code-editor>
```

Wrapping disables the highlighted overlay and the gutter so line numbers never
drift:

```html
<lm-code-editor wrap></lm-code-editor>
```

Read-only, loading and errors:

```html
<lm-code-editor readonly></lm-code-editor>
<lm-code-editor loading></lm-code-editor>
<lm-code-editor error="The file could not be loaded."></lm-code-editor>
```

### Custom engine

An adapter mounts its engine in a host and reports edits back:

```ts
import {
  registerCodeEditorAdapter,
  type CodeEditorAdapter,
  type CodeEditorSession,
} from '@lumbre-ui/components/code-editor';

const adapter: CodeEditorAdapter = {
  id: 'my-engine',
  mount(host, context) {
    const area = document.createElement('textarea');
    area.value = context.value;
    area.readOnly = context.readOnly;
    host.append(area);

    area.addEventListener('input', () => context.emitInput(area.value));
    area.addEventListener('change', () => context.emitChange(area.value));

    const session: CodeEditorSession = {
      setValue(value) {
        area.value = value;
      },
      getValue: () => area.value,
      setReadOnly(readOnly) {
        area.readOnly = readOnly;
      },
      focus: () => area.focus(),
      destroy: () => area.remove(),
    };

    return session;
  },
};

registerCodeEditorAdapter(adapter);
```

```html
<lm-code-editor adapter="my-engine" label="Custom engine"></lm-code-editor>
```

If the adapter is not registered or fails to mount, the editor falls back to the
textarea engine, emits `lm-error` and shows a message.

### Status and selection

```html
<lm-code-editor line-numbers></lm-code-editor>
<script type="module">
  const editor = document.querySelector('lm-code-editor');
  editor.addEventListener('lm-selection-change', (event) => {
    const { line, column } = event.detail;
    console.log(`Ln ${line}, Col ${column}`);
  });
</script>
```

## API

### Attributes and properties

`lm-code-editor` also supports the [editor host properties](./editor.md#attributes-and-properties).

| Attribute      | Property      | Type                  | Default    | Description                                      |
| -------------- | ------------- | --------------------- | ---------- | ------------------------------------------------ |
| `value`        | `value`       | `string`              | `""`       | Current source value                             |
| `language`     | `language`    | `string`              | `""`       | Explicit language id or alias                    |
| `name`         | `name`        | `string`              | `""`       | File name used for detection                     |
| `mime-type`    | `mimeType`    | `string`              | `""`       | MIME type used for detection                     |
| `file`         | `file`        | `File`                | none       | Metadata only; contents are not read             |
| `line-numbers` | `lineNumbers` | `boolean`             | `false`    | Shows the line-number gutter                     |
| `wrap`         | `wrap`        | `boolean`             | `false`    | Wraps lines and disables overlay and gutter      |
| `indent-size`  | `indentSize`  | `number`              | `2`        | Spaces inserted by Tab                           |
| `tab-behavior` | `tabBehavior` | `"indent" \| "focus"` | `"indent"` | Whether Tab indents or moves focus               |
| —              | `highlighter` | `CodeHighlighter`     | none       | Instance highlighter override                    |
| `adapter`      | `adapter`     | `string`              | `""`       | Engine id; empty or `textarea` uses the built-in |
| —              | `adapters`    | `CodeEditorAdapter[]` | `[]`       | Instance engine adapters                         |

### Methods

- `focus()` focuses the textarea or the mounted engine.
- `reset()` restores the initial value and clears `dirty`.

### Events

- `lm-input`: user edit. Detail `{ value, dirty }`.
- `lm-change`: committed textarea value. Detail `{ value }`.
- `lm-save`: Ctrl/Cmd+S. Detail `{ value }`.
- `lm-selection-change`: selection changed. Detail `{ start, end, line, column }`.
- `lm-error`: a requested adapter could not mount. Detail `{ adapter }`.

### Adapter contract

```ts
interface CodeEditorAdapter {
  id: string;
  languages?: string[];
  priority?: number;
  mount(
    host: HTMLElement,
    context: CodeEditorAdapterContext,
  ): CodeEditorSession | Promise<CodeEditorSession>;
}

interface CodeEditorSession {
  setValue(value: string): void;
  getValue(): string;
  setReadOnly(readOnly: boolean): void;
  focus(): void;
  destroy(): void;
  setSelection?(start: number, end: number): void;
}
```

`context` exposes `host`, `value`, `language`, `label`, `readOnly`,
`emitInput()`, `emitChange()`, `requestSave()` and `updateStatus()`. Instance
adapters win over the global registry.

### Parts

| Part              | Description                    |
| ----------------- | ------------------------------ |
| `base`            | Editor wrapper                 |
| `header`          | Header row                     |
| `toolbar`         | Toolbar row                    |
| `surface`         | Editing surface                |
| `gutter`          | Line-number gutter             |
| `gutter-track`    | Scrollable gutter content      |
| `editor`          | Textarea and highlight wrapper |
| `highlight`       | Highlighted overlay            |
| `textarea`        | Native textarea                |
| `engine`          | External engine host           |
| `loading`         | Loading overlay                |
| `message`         | Error message                  |
| `status`          | Status row                     |
| `status-language` | Language label                 |
| `status-position` | Line and column                |
| `dirty`           | Unsaved-changes indicator      |

### CSS custom properties

| Property                     | Description            |
| ---------------------------- | ---------------------- |
| `--lm-code-editor-min-block` | Minimum editing height |
| `--lm-code-font`             | Code font family       |
| `--lm-code-font-size`        | Code font size         |
| `--lm-code-line-height`      | Code line height       |
| `--lm-code-padding`          | Editor padding         |
| `--lm-code-gutter-bg`        | Gutter background      |
| `--lm-code-gutter-fg`        | Gutter text color      |
| `--lm-code-keyword`          | Keyword color          |
| `--lm-code-string`           | String color           |
| `--lm-code-comment`          | Comment color          |

## Accessibility

- The native textarea keeps the accessible value and selection.
- The highlighted overlay and the gutter are hidden from assistive technology.
- The textarea has a localized fallback label when `label` is empty.
- Tab indents by default; set `tab-behavior="focus"` to keep the browser focus
  behavior.
- The editor is a labelled group when `label` is set.
- Loading is announced through a status region and errors use `role="alert"`.

## Related

- [Editor](./editor.md)
- [Code](./code.md)
- [Agnostic content components](../agnostic-content.md)
- [API guidelines](../api-guidelines.md)
