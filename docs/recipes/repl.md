# REPL recipe

Status: **guide**. This recipe composes `lm-prompt`, `lm-console` and
`@lumbre-ui/core/repl`; there is no `lm-repl` component, so the evaluator,
the output surface and the history policy stay yours.

## 1. When to use it

Use this recipe for an evaluation loop: run an expression, print its result and
keep a command history. It is not a shell: there is no PTY, ANSI stream or
terminal emulator. For those, use `lm-terminal` with the xterm adapter.

## 2. Markup

```html
<lm-prompt id="repl-input" prompt="›" language="javascript" label="REPL input"></lm-prompt>
<lm-console id="repl-output" label="REPL output"></lm-console>
```

## 3. Wiring

The prompt submits on `Enter` and adds a line on `Shift+Enter`, so
`event.detail.value` may contain newlines.

```ts
import '@lumbre-ui/components/prompt';
import '@lumbre-ui/components/console';
import { runRepl } from '@lumbre-ui/core/repl';

const input = document.querySelector('lm-prompt');
const output = document.querySelector('lm-console');

input.addEventListener('lm-submit', async (event) => {
  const code = event.detail.value;
  const outcome = await runRepl({
    code,
    timeout: 5000,
    evaluator: async ({ signal }) => evaluate(code, { signal }),
  });

  for (const line of outcome.lines) output.write(line.text, line.level);
  if (!outcome.ok) output.write(outcome.error ?? 'Evaluation failed', 'error');
});
```

`runRepl()` handles the timeout, aborts the evaluator through the provided
signal, and normalizes strings, `{ text, level }` lines, arrays and other values.

## 4. History

`lm-prompt` keeps a local history by default. To persist it or share it, pass a
`PromptHistory`:

```ts
import { LocalPromptHistory } from '@lumbre-ui/core/history';

const history = new LocalPromptHistory({ limit: 200 });
input.history = history;

// Optional: seed it from storage.
for (const entry of await loadEntries()) history.add(entry);
```

A PTY-backed source can implement the same interface. The prompt does not merge
sources: if you need PTY history plus a local fallback, do the merge inside your
`PromptHistory` implementation and keep `entries()` ordered oldest first.

## 5. Diagnostics

`lm-prompt` accepts the same `CodeDiagnosticProvider` as `lm-code-editor`; the
prompt does not parse the input itself. For a SQL REPL, underline the current
error without blocking the submission, and let the app decide whether to run it:

```ts
input.diagnostics = ({ value }) => parseErrors(value);
input.addEventListener('lm-diagnostic', (event) => {
  if (event.detail.diagnostics.length > 0) output.write('Fix the statement', 'warning');
});
```

See [Prompt · Diagnostics](../components/prompt.md#diagnostics) for the range
rules, the debounce and the accessibility wiring.

## 6. Evaluation history

When the app needs undo across evaluations, keep a `CommandHistory` of
`{ code, lines }` snapshots next to this recipe and restore both the prompt value
and the console contents. The core does not impose it: output ownership stays
with the app.

## 7. Safety

`runRepl()` is not a sandbox. For untrusted code, evaluate in a worker or on a
server with its own isolation and resource limits, and forward cancellation to
the `signal`. Do not `eval()` arbitrary input in the page.

## 8. PTY terminals

An ANSI/PTY shell is a different product: the shell composes commands, so the
prompt and the echo belong to its byte stream. Use
[`lm-terminal`](../components/terminal.md) with the
`@lumbre-ui/components/terminal/xterm` adapter instead of this recipe. Do not
pair `lm-prompt` with `lm-terminal`: the text adapter is read-only, and with
xterm there would be two inputs and a duplicated prompt.
