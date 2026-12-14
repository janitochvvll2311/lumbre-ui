/** Bidirectional byte stream between the terminal and a PTY or parser. */
export interface TerminalTransport {
  /** Sends user input or control sequences to the session. */
  write(data: string): void;
  /** Subscribes to session output. Returns an unsubscribe function. */
  onData(listener: (data: string) => void): () => void;
  /** Reports the viewport size, in columns and rows, when it changes. */
  resize?(cols: number, rows: number): void;
}

/** Context passed to a terminal adapter when it mounts. */
export interface TerminalAdapterContext {
  /** Sends data from the view (for example a keystroke) to the transport. */
  write(data: string): void;
  /** Reports a new viewport size to the transport. */
  resize(cols: number, rows: number): void;
}

/** Live view created by a {@link TerminalAdapter}. */
export interface TerminalAdapterSession {
  /** Renders one chunk of session output. */
  write(data: string): void;
  /** Clears the viewport. */
  clear?(): void;
  /** Focuses the interactive surface. */
  focus?(): void;
  /** Releases listeners and DOM. */
  dispose(): void;
}

/** Pluggable renderer: a text fallback, xterm.js or a custom emulator. */
export interface TerminalAdapter {
  /** Stable identifier, for diagnostics. */
  id?: string;
  /** Mounts the view inside `host` and wires it to `context`. */
  mount(
    host: HTMLElement,
    context: TerminalAdapterContext,
  ): TerminalAdapterSession | Promise<TerminalAdapterSession>;
}

/** Detail of `lm-terminal-error`. */
export interface TerminalErrorDetail {
  /** Failure message from the adapter. */
  message: string;
}

/** Detail of `lm-terminal-ready`. */
export interface TerminalReadyDetail {
  /** Adapter identifier, when it declares one. */
  adapter?: string;
}

/** Detail of `lm-terminal-truncate`. */
export interface TerminalTruncateDetail {
  /** Chunks dropped from the pending buffer, oldest first. */
  dropped: number;
}
