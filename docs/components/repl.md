# REPL

Status: **experimental**.

`<lm-repl>` composes `lm-code-editor` and `lm-console` into an evaluation
surface. The evaluator is injected: the component ships no language runtime,
worker or sandbox, so it never runs code on its own.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/repl';
```

## Examples

```html
<lm-repl language="javascript" label="Playground"></lm-repl>
```

```ts
const repl = document.querySelector('lm-repl');
repl.evaluator = async ({ code, signal }) => {
  const worker = new Worker('/evaluator.js');
  signal.addEventListener('abort', () => worker.terminate());
  return runInWorker(worker, code);
};
```

Results can be text, a `ConsoleLine`, an array of either, or any value that is
stringified.

## API

| Attribute  | Property    | Type            | Default | Description                                   |
| ---------- | ----------- | --------------- | ------- | --------------------------------------------- |
| `value`    | `value`     | `string`        | `""`    | Current input                                 |
| `language` | `language`  | `string`        | `""`    | Language passed to the editor                 |
| —          | `evaluator` | `ReplEvaluator` | none    | Injected evaluator; without one, runs no-op   |
| `timeout`  | `timeout`   | `number`        | `5000`  | Milliseconds before aborting; `0` disables it |
| `label`    | `label`     | `string`        | `""`    | Accessible name for the editor and output     |
| `busy`     | `busy`      | `boolean`       | `false` | Whether an evaluation is running (read-only)  |

`ReplEvaluator` is `(context: { code, signal }) => unknown | Promise<unknown>`.
The `signal` is aborted when `timeout` expires; honor it to stop work.

Methods:

- `run()` evaluates the current value.
- `clear()` empties the output and forgets the recorded runs.
- `undo()` restores the previous submission and its output.
- `redo()` reapplies the next submission and its output.
- `resetHistory()` forgets the runs without clearing the output.
- `canUndo` and `canRedo` report availability.

Parts: `base`, `editor`, `toolbar`, `run`, `clear`, `output`.

Events:

- `lm-repl-run` when an evaluation starts. Detail `{ code }`.
- `lm-repl-result` after success. Detail `{ code, value }`.
- `lm-repl-error` on failure or timeout. Detail `{ code, message, timedOut }`.

## Behavior

- Ctrl/Cmd+Enter in the editor runs the input.
- Each run is one step in a `CommandHistory` from `@lumbre-ui/core/history`;
  `undo()` restores both the submitted code and the output it produced.
- While an evaluation runs, `busy` is `true` and the Run button is disabled.
- A timed-out evaluation is aborted, printed as an error and reported with
  `timedOut: true`.
- The default history is in memory only; persist evaluations yourself if
  needed.

## Security

The component is a shell, not a sandbox. An evaluator that runs in the page has
the page's privileges. For untrusted code, evaluate in a worker or on a server
with its own timeout, isolation and resource limits, and wire cancellation to
the provided `signal`.

## Accessibility

- The editor and the output region have accessible names; pass `label` to scope
  them to the command or notebook.
- Errors from timeouts and rejected evaluations are announced by the console's
  polite live region with an `Error:` prefix.
- Run and Clear are native buttons with visible focus.

## Related

- [Code editor](./code-editor.md)
- [Console](./console.md)
