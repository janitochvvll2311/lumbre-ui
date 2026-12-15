# Terminal

Status: **experimental**.

`<lm-terminal>` is a thin ANSI/PTY host: a transport provides the byte stream, an
adapter renders it, and the component wires input, output and size changes. It
ships no PTY, WebSocket or emulator.

The default text adapter renders plain text and has no input. The opt-in
`@lumbre-ui/components/terminal/xterm` subpath adds ANSI emulation through
xterm.js, loaded on demand from optional peers.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/terminal';
import { createTerminalSimulator } from '@lumbre-ui/components/terminal';
```

For ANSI emulation, install the optional peers and import the subpath:

```bash
bun add @xterm/xterm @xterm/addon-fit
```

```ts
import { xtermAdapter } from '@lumbre-ui/components/terminal/xterm';

terminal.adapter = xtermAdapter();
```

You do not need to import `@xterm/xterm/css/xterm.css`: the adapter injects
xterm's stylesheet into the root that hosts the view (reference-counted), so it
also works inside `lm-terminal`'s shadow root. Importing it globally is harmless
but unnecessary.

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

Parts: `base`, `surface`, `output` (text adapter), `xterm` (xterm adapter).

The frame has a definite block size so emulators can fit their rows:
`--lm-terminal-height` (default `22rem`). `--lm-terminal-padding` (default
`0.75rem`) keeps the output away from the frame in both adapters. The text
adapter scrolls inside an internal [`lm-scrollbar`](./scrollbar.md), so the
themed scrollbar tokens apply; xterm keeps its own viewport.

Events: `lm-terminal-ready` after an adapter mounts, `lm-terminal-error` with
`{ message }` when it fails, and `lm-terminal-truncate` with `{ dropped }` when
buffered output had to be discarded.

## Transport

```ts
interface TerminalTransport {
  write(data: string): void;
  onData(listener: (data: string) => void): () => void;
  resize?(cols: number, rows: number): void;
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
flushed when the session is ready. The buffer is capped so a failed or stalled
mount cannot grow without bound, and it is discarded when the adapter fails. If
the cap is reached, the oldest chunks are dropped and `lm-terminal-truncate`
reports `{ dropped }` before the remaining output is flushed.

## Text adapter

`textAdapter()` is the built-in fallback. It appends every chunk as a separate
text node inside a polite live region, so assistive technology announces only
the new output and earlier selection is not rebuilt. The internal
[`lm-scrollbar`](./scrollbar.md) viewport is focusable and supports PageUp,
PageDown, Home and End.

"Plain text" means literal bytes: it does not interpret ANSI escapes, `\r` or
`\b`. Use the xterm adapter for real PTY streams; the simulator's
`{ ansi: false }` mode only emits plain `\n`.

## xterm adapter

`xtermAdapter(options)` returns an adapter that mounts xterm.js, fits it to the
host and follows host resizes with a `ResizeObserver`.

| Option             | Type         | Default     | Description                            |
| ------------------ | ------------ | ----------- | -------------------------------------- |
| `theme`            | `XtermTheme` | from tokens | Per-slot overrides of the ANSI palette |
| `fontFamily`       | `string`     | host font   | Font stack                             |
| `fontSize`         | `number`     | host size   | Font size, in pixels                   |
| `lineHeight`       | `number`     | `1.2`       | Line height multiplier                 |
| `scrollback`       | `number`     | `1000`      | Scrollback lines kept in memory        |
| `screenReaderMode` | `boolean`    | `true`      | Accessible buffer for screen readers   |
| `fit`              | `boolean`    | `true`      | Fit to the host and follow resizes     |
| `minHeight`        | `string`     | `"12rem"`   | Minimum block size of the mount        |
| `cursorBlink`      | `boolean`    | `true`      | Blinking caret                         |

The default theme is resolved from design tokens against the live color scheme:
`--lm-terminal-bg`/`--lm-terminal-fg` first, then `--lm-color-surface-sunken`,
`--lm-color-text`, the semantic palette and the syntax palette for the 16 ANSI
slots. Overrides win per slot:

```ts
terminal.adapter = xtermAdapter({ theme: { cursor: 'crimson' } });
```

`xtermAdapter` imports `@xterm/xterm` and `@xterm/addon-fit` when it mounts. If
they are not installed, `lm-terminal` emits `lm-terminal-error` with an
installation hint instead of throwing.

## Simulator

`createTerminalSimulator()` returns an in-memory `TerminalTransport` that echoes
input, supports backspace, Ctrl+C and ArrowUp/ArrowDown history, and implements
`help`, `echo`, `history`, `clear` and `exit`.

With the default `{ ansi: true }`, use the xterm adapter. Pass `{ ansi: false }`
only for plain-text demos: it emits `\n` instead of `\r\n`, but backspace has no
visual feedback, history prints a new line instead of replacing the current one,
and `clear` is a no-op. Those commands rewrite or erase the screen, which the
text adapter does not emulate.

It is a fixture, not a sandbox: do not run untrusted code with it.

## Composition

`lm-terminal` is output-only: it owns the byte stream view and the transport,
not the command line. Pick the composition by who composes commands:

| Goal                | Compose                                             | Input owner                       |
| ------------------- | --------------------------------------------------- | --------------------------------- |
| ANSI/PTY terminal   | `lm-terminal` + `terminal/xterm`                    | The shell; xterm sends keystrokes |
| Command REPL        | `lm-prompt` + `lm-console` + `@lumbre-ui/core/repl` | `lm-prompt`                       |
| Structured log view | `lm-console`                                        | None                              |

Do not pair `lm-prompt` with `lm-terminal`: the text adapter is read-only, and
with xterm there would be two inputs and a duplicated prompt. For a REPL, use
`lm-prompt` and `lm-console`; for a PTY, use the xterm adapter.

## Accessibility

- The region is a labelled `group`.
- The text adapter exposes its output as a polite `log`.
- The xterm adapter enables xterm's screen-reader mode by default and keeps a
  focusable surface; `screenReaderMode: false` opts out.
- The fallback region label and the xterm missing-dependency error are localized
  through `msg()` and update with locale changes.
- Output wraps with `pre-wrap`/`overflow-wrap: anywhere` inside the scrollable
  surface, keeping text inside narrow and RTL containers; adapter failures
  replace the surface with a visible message and emit `lm-terminal-error`.
- Forced-colors mode maps borders and focus to `CanvasText`/`Highlight`. The
  host has no CSS animations or transitions, so reduced motion needs no
  override; transport/adapter content owns its own presentation.

## Related

- [Prompt](./prompt.md)
- [Console](./console.md)
- [REPL recipe](../recipes/repl.md)
