# Prompt

Status: **experimental**.

`<lm-prompt>` is a command prompt with highlighting, input history and
inline diagnostics. `Enter` submits and `Shift+Enter` inserts a newline, so
multiline input is explicit: the row grows with the value up to
`--lm-prompt-max-height` (default `8rem`). It owns no evaluation, no parser and
no output: it emits `lm-submit` and leaves the response to the app.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/prompt';
```

## Examples

```html
<lm-prompt prompt="$" language="shell" label="Terminal command"></lm-prompt>
```

```ts
prompt.addEventListener('lm-submit', async (event) => {
  const result = await run(event.detail.value);
  console.write(result);
});
```

Multiline SQL with `Shift+Enter`:

```html
<lm-prompt prompt="sql>" language="sql" label="SQL statement"></lm-prompt>
```

```ts
prompt.addEventListener('lm-submit', (event) => {
  // event.detail.value may contain newlines
  runStatement(event.detail.value);
});
```

History is local by default. To persist or share it, pass a `PromptHistory`:

```ts
import { LocalPromptHistory } from '@lumbre-ui/core/history';

const history = new LocalPromptHistory({ limit: 200 });
prompt.history = history;
```

The prompt does not merge sources: if you combine persisted and local entries,
do it inside your `PromptHistory` and keep `entries()` oldest first. A PTY
terminal does not feed this history: the shell owns its own history inside the
xterm adapter.

## API

| Attribute       | Property       | Type                     | Default | Description                                          |
| --------------- | -------------- | ------------------------ | ------- | ---------------------------------------------------- |
| `value`         | `value`        | `string`                 | `""`    | Current value; may contain `\n`                      |
| `prompt`        | `prompt`       | `string`                 | `""`    | Prefix glyph or text                                 |
| `language`      | `language`     | `string`                 | `""`    | Language used for highlighting                       |
| `label`         | `label`        | `string`                 | `""`    | Accessible name of the input                         |
| —               | `history`      | `PromptHistory`          | local   | History source; defaults to local                    |
| `history-limit` | `historyLimit` | `number`                 | `100`   | Maximum local entries                                |
| `disabled`      | `disabled`     | `boolean`                | `false` | Disables editing and navigation                      |
| —               | `diagnostics`  | `CodeDiagnosticProvider` | —       | Inline diagnostics; same contract as the code editor |

Methods:

- `submit()` emits `lm-submit`; unless it is canceled, it records the value in
  history and clears the input.
- `previous()`/`next()` move through history; the last step restores the draft.
- `clearHistory()` clears the history source.
- `refreshDiagnostics()` runs the diagnostic provider immediately.
- `focus()` focuses the input.

Parts: `base`, `prompt`, `field`, `highlight`, `input`, `status`.

Events: `lm-input` with `{ value }` and `lm-submit` with `{ value }`. Cancel
`lm-submit` to keep the value in the input; canceled submissions are not
recorded in history. `lm-diagnostic` carries the normalized `{ diagnostics }`
after every recalculation.

## Behavior

- **Enter submits and clears the input**; cancel `lm-submit` to keep the value
  (for example, to show a validation error). Canceled submissions are not stored
  in history. **Shift+Enter inserts a newline**. Ctrl/Cmd+Enter also submits.
- The row grows with the value up to `--lm-prompt-max-height` (default `8rem`)
  and then scrolls; the highlight overlay follows the textarea scroll.
- ArrowUp and ArrowDown navigate history only when the caret is on the first or
  last line with no selection; inside a multiline value they move the caret.
- Editing resets navigation, so the next ArrowUp starts from the newest entry.
- Highlighting reuses the registered highlighter for `language`; without one the
  text stays plain.
- Diagnostics come from an optional provider; the prompt never parses the value
  itself.
- The input is a native `<textarea rows="1">`: selection, IME and selection
  deletion come from the browser.
- Empty submissions are not stored.

## Diagnostics

`lm-prompt` accepts the same `CodeDiagnosticProvider` contract as
`lm-code-editor`, so a SQL REPL can reuse one provider for both surfaces:

```ts
import type { CodeDiagnostic, CodeDiagnosticProvider } from '@lumbre-ui/components/code-editor';

const diagnostics: CodeDiagnosticProvider = ({ value }) => {
  const items: CodeDiagnostic[] = [];
  // Your parser or linter; messages are owned by the provider.
  return items;
};

sqlPrompt.diagnostics = diagnostics;
sqlPrompt.addEventListener('lm-diagnostic', (event) => {
  status.textContent = `${event.detail.diagnostics.length} diagnostics`;
});
```

A diagnostic is `{ message, severity?, start, end }`, where `start` is
inclusive and `end` exclusive, both UTF-16 offsets into the raw `value`.
`severity` is `error` (default), `warning` or `info`. The prompt clamps ranges
to the value, drops empty ranges, deduplicates, sorts by offset and caps the
result at 100 entries.

- Ranges are underlined in the highlight overlay with `title` set to the
  message; styling uses the shared `.token.diagnostic-{severity}` classes.
- The provider runs 150 ms after an edit or language change; call
  `refreshDiagnostics()` to run it immediately. Async providers are supported
  and stale responses are discarded.
- Setting `diagnostics` to `undefined` clears the current underlines.
- Returning `[]` clears them too. Diagnostics do not block submission; cancel
  `lm-submit` if an invalid value must stay in the input.

## History contract

`PromptHistory` lives in `@lumbre-ui/core/history`:

```ts
interface PromptHistory {
  entries(): readonly string[] | Promise<readonly string[]>;
  add(entry: string): void | Promise<void>;
  clear?(): void | Promise<void>;
  subscribe?(listener: () => void): () => void;
}
```

`LocalPromptHistory` is the in-memory implementation. A PTY-backed source wins
when passed; the prompt itself never merges sources. If the shell needs PTY
history with a local fallback, implement the merge in the source and pass it in.

## Styling

- `--lm-prompt-max-height` (default `8rem`) caps the grown row.
- `--lm-prompt-radius`, `--lm-prompt-border-width`,
  `--lm-prompt-border-end-width`, `--lm-prompt-border-color` and
  `--lm-prompt-bg` style the frame.

## Accessibility

- The input has an accessible name; pass `label` to scope it to the command.
- The prompt is a native `<textarea>`, so assistive technology reports a
  multiline field; `Enter`/`Shift+Enter` are the only custom keys.
- The prefix is decorative and hidden from assistive technology.
- The diagnostic summary is a visually hidden live region exposed through
  `part="status"`; the textarea gets `aria-invalid="true"` for errors and points
  `aria-describedby` at the summary while diagnostics exist.
- Focus is visible on the wrapper and the caret remains visible over the
  highlight overlay.
- The fallback input label and diagnostic count summaries are localized through
  `msg()` (`Línea de comandos`, `Errores`, `Advertencias`, `Información` in
  Spanish) and update when the locale changes.
- Padding, scrollbar compensation and the prompt/input row use logical
  properties, keeping the mirrored overlay aligned in RTL and narrow containers.
- Forced-colors mode maps the border, focus ring, text, caret and selection to
  `CanvasText`/`Highlight`/`HighlightText`. The component has no animations or
  transitions, so reduced motion needs no override.

## Related

- [Console](./console.md)
- [REPL recipe](../recipes/repl.md)
- [Code editor](./code-editor.md)
