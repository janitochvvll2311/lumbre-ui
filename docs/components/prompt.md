# Prompt

Status: **experimental**.

`<lm-prompt>` is a command prompt with highlighting and input history. `Enter`
submits and `Shift+Enter` inserts a newline, so multiline input is explicit: the
row grows with the value up to `--lm-prompt-max-height` (default `8rem`). It owns
no evaluation and no output: it emits `lm-submit` and leaves the response to the
app.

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

| Attribute       | Property       | Type            | Default | Description                       |
| --------------- | -------------- | --------------- | ------- | --------------------------------- |
| `value`         | `value`        | `string`        | `""`    | Current value; may contain `\n`   |
| `prompt`        | `prompt`       | `string`        | `""`    | Prefix glyph or text              |
| `language`      | `language`     | `string`        | `""`    | Language used for highlighting    |
| `label`         | `label`        | `string`        | `""`    | Accessible name of the input      |
| —               | `history`      | `PromptHistory` | local   | History source; defaults to local |
| `history-limit` | `historyLimit` | `number`        | `100`   | Maximum local entries             |
| `disabled`      | `disabled`     | `boolean`       | `false` | Disables editing and navigation   |

Methods:

- `submit()` emits `lm-submit` and records the value.
- `previous()`/`next()` move through history; the last step restores the draft.
- `clearHistory()` clears the history source.
- `focus()` focuses the input.

Parts: `base`, `prompt`, `field`, `highlight`, `input`.

Events: `lm-input` with `{ value }` and `lm-submit` with `{ value }`. Cancel
`lm-submit` to keep the value in the input.

## Behavior

- **Enter submits and clears the input**; cancel `lm-submit` to keep the value
  (for example, to show a validation error). **Shift+Enter inserts a
  newline**. Ctrl/Cmd+Enter also submits.
- The row grows with the value up to `--lm-prompt-max-height` (default `8rem`)
  and then scrolls; the highlight overlay follows the textarea scroll.
- ArrowUp and ArrowDown navigate history only when the caret is on the first or
  last line with no selection; inside a multiline value they move the caret.
- Editing resets navigation, so the next ArrowUp starts from the newest entry.
- Highlighting reuses the registered highlighter for `language`; without one the
  text stays plain.
- The input is a native `<textarea rows="1">`: selection, IME and selection
  deletion come from the browser.
- Empty submissions are not stored.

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
- Focus is visible on the wrapper and the caret remains visible over the
  highlight overlay.

## Related

- [Console](./console.md)
- [REPL recipe](../recipes/repl.md)
- [Code editor](./code-editor.md)
