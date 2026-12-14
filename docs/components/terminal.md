# Terminal

Status: **experimental**.

`<lm-terminal>` is a thin ANSI/PTY host: a transport provides the byte stream, an
adapter renders it, and the component wires input, output and size changes. It
ships no PTY, WebSocket or emulator.

The default text adapter renders plain text and has no input. The planned opt-in
`@lumbre-ui/components/terminal/xterm` adapter will add ANSI emulation through
xterm.js as an optional peer.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/terminal';
import { createTerminalSimulator } from '@lumbre-ui/components/terminal';
```

## Examples

Validate the host with the built-in simulator:

```ts
import { createTerminalSimulator } from '@lumbre-ui/components/terminal';

const terminal = document.querySelector('lm-terminal');
terminal.transport = createTerminalSimulator({ ansi: false });
```

A real transport is a thin WebSocket or worker wrapper:

```ts
terminal.transport = {
  write: (data) => socket.send(data),
  onData: (listener) => {
    socket.addEventListener('message', (event) => listener(event.data));
    return () => socket.close();
  },
  resize: (cols, rows) => socket.send(JSON.stringify({ type: 'resize', cols, rows })),
  history: ptyHistory, // optional PromptHistory
};
```

## API

| Attribute | Property    | Type                | Default | Description                        |
| --------- | ----------- | ------------------- | ------- | ---------------------------------- |
| `label`   | `label`     | `string`            | `""`    | Accessible name of the terminal    |
| —         | `transport` | `TerminalTransport` | none    | Injected byte stream               |
| —         | `adapter`   | `TerminalAdapter`   | text    | Renderer; defaults to the text one |

Methods:

- `write(data)` sends raw input to the transport.
- `focus()` focuses the adapter surface.
- `clear()` clears the adapter viewport.
- `history` returns `transport.history` when the session exposes it.

Parts: `base`, `surface`, `output` (text adapter).

Events: `lm-terminal-ready` after an adapter mounts and `lm-terminal-error` with
`{ message }` when it fails.

## Transport

```ts
interface TerminalTransport {
  write(data: string): void;
  onData(listener: (data: string) => void): () => void;
  resize?(cols: number, rows: number): void;
  history?: PromptHistory;
}
```

The component subscribes on connect and unsubscribes on disconnect. It never
disposes the transport: ownership stays with the app.

## Adapter contract

```ts
interface TerminalAdapter {
  id?: string;
  mount(host, context): TerminalAdapterSession | Promise<TerminalAdapterSession>;
}

interface TerminalAdapterContext {
  write(data: string): void;
  resize(cols: number, rows: number): void;
}

interface TerminalAdapterSession {
  write(data: string): void;
  clear?(): void;
  focus?(): void;
  dispose(): void;
}
```

`context.write` sends view input to the transport and `context.resize` reports
the viewport. Output that arrives before an asynchronous mount is buffered and
flushed when the session is ready.

## Simulator

`createTerminalSimulator()` returns an in-memory `TerminalTransport` that echoes
input, supports backspace, Ctrl+C and ArrowUp/ArrowDown history, and implements
`help`, `echo`, `history`, `clear` and `exit`. Its command list is a
`PromptHistory`, so it also validates prompt wiring. Pass `{ ansi: false }` when
using the text adapter.

It is a fixture, not a sandbox: do not run untrusted code with it.

## History

When the PTY provides history, expose it as `PromptHistory` and reuse
`terminal.history` for `lm-prompt`. If the source cannot provide history,
implement the fallback or merge inside your `PromptHistory` (oldest first);
neither the terminal nor the prompt invents a mixed policy.

## Accessibility

- The region is a labelled `group`.
- The text adapter exposes its output as a polite `log`.
- For ANSI sessions, the xterm adapter enables its screen-reader mode and keeps
  a focusable surface.

## Related

- [Prompt](./prompt.md)
- [Console](./console.md)
- [REPL recipe](../recipes/repl.md)
