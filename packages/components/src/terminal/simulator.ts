import type { PromptHistory } from '@lumbre-ui/core/history';
import type { TerminalTransport } from './terminal-types.js';

/** Options for {@link createTerminalSimulator}. */
export interface TerminalSimulatorOptions {
  /** Prompt prefix. Defaults to `$ `. */
  prompt?: string;
  /** Lines printed when the first listener subscribes. */
  banner?: readonly string[];
  /** Emit ANSI escapes (colors, clear). Defaults to `true`. */
  ansi?: boolean;
}

/** In-memory PTY stand-in for demos and tests. */
export interface TerminalSimulator extends TerminalTransport {
  /** Current input line. */
  readonly line: string;
  /** Submitted commands, oldest first. */
  readonly commands: readonly string[];
  /** Last reported viewport size. */
  readonly size: { cols: number; rows: number };
  /** Releases listeners and stops the session. */
  dispose(): void;
}

const HELP = [
  'Simulated PTY. Commands:',
  '  help            show this help',
  '  echo <text>     print text',
  '  history         list submitted commands',
  '  clear           clear the screen',
  '  exit            close the session',
];

function color(enabled: boolean, code: number, text: string): string {
  return enabled ? `\u001b[${code}m${text}\u001b[0m` : text;
}

/**
 * Creates a small, dependency-free PTY simulator.
 *
 * It echoes input, supports backspace, Ctrl+C, history with ArrowUp/ArrowDown
 * and a few commands, and exposes its command list as a `PromptHistory`. Use it
 * to validate a terminal adaptor or a prompt without a backend.
 */
export function createTerminalSimulator(options: TerminalSimulatorOptions = {}): TerminalSimulator {
  const prompt = options.prompt ?? '$ ';
  const ansi = options.ansi ?? true;
  const listeners = new Set<(data: string) => void>();
  const historyListeners = new Set<() => void>();
  const commands: string[] = [];
  let line = '';
  let historyIndex = 0;
  let closed = false;
  let started = false;
  let size = { cols: 80, rows: 24 };

  const emit = (data: string): void => {
    if (!data) return;
    for (const listener of listeners) listener(data);
  };

  const printPrompt = (): void => emit(prompt);

  const replaceLine = (next: string): void => {
    line = next;
    if (ansi) emit(`\r\u001b[2K${prompt}${line}`);
    else emit(`\r${prompt}${line}`);
  };

  const history: PromptHistory = {
    entries: () => [...commands],
    add: (entry) => {
      const text = String(entry);
      if (!text) return;
      commands.push(text);
      for (const listener of historyListeners) listener();
    },
    clear: () => {
      commands.length = 0;
      for (const listener of historyListeners) listener();
    },
    subscribe: (listener) => {
      historyListeners.add(listener);
      return () => {
        historyListeners.delete(listener);
      };
    },
  };

  const submit = (): void => {
    const submitted = line;
    line = '';
    emit('\r\n');
    if (!submitted.trim()) {
      printPrompt();
      return;
    }
    history.add(submitted);
    const [command, ...rest] = submitted.trim().split(/\s+/);
    const argument = rest.join(' ');

    switch (command) {
      case 'help':
        for (const entry of HELP) emit(`${entry}\r\n`);
        break;
      case 'echo':
        emit(`${argument}\r\n`);
        break;
      case 'history':
        for (const [index, entry] of commands.entries()) {
          emit(`${color(ansi, 90, String(index + 1).padStart(3))}  ${entry}\r\n`);
        }
        break;
      case 'clear':
        if (ansi) emit('\u001b[2J\u001b[H');
        break;
      case 'exit':
        closed = true;
        emit(`${color(ansi, 90, 'Session closed.')}\r\n`);
        return;
      default:
        emit(`${color(ansi, 31, `sh: ${command}: command not found`)}\r\n`);
    }

    historyIndex = commands.length;
    printPrompt();
  };

  return {
    get line() {
      return line;
    },
    get commands() {
      return [...commands];
    },
    get size() {
      return { ...size };
    },
    history,
    write(data: string): void {
      if (closed) return;
      let index = 0;
      while (index < data.length) {
        const char = data.charAt(index);
        if (char === '\r' || char === '\n') {
          submit();
          index += 1;
          continue;
        }
        if (char === '\u0003') {
          line = '';
          emit('^C\r\n');
          printPrompt();
          index += 1;
          continue;
        }
        if (char === '\u007f' || char === '\b') {
          if (line.length > 0) {
            line = line.slice(0, -1);
            emit('\b \b');
          }
          index += 1;
          continue;
        }
        if (char === '\u001b' && data.charAt(index + 1) === '[') {
          const key = data.charAt(index + 2);
          if (key === 'A') {
            if (commands.length > 0) {
              historyIndex = Math.max(0, Math.min(commands.length - 1, historyIndex - 1));
              replaceLine(commands[historyIndex] ?? '');
            }
          } else if (key === 'B') {
            historyIndex = Math.min(commands.length, historyIndex + 1);
            replaceLine(commands[historyIndex] ?? '');
          }
          index += 3;
          continue;
        }
        if (char >= ' ') {
          line += char;
          emit(char);
        }
        index += 1;
      }
    },
    onData(listener: (data: string) => void): () => void {
      listeners.add(listener);
      if (!started) {
        started = true;
        for (const entry of options.banner ?? []) emit(`${entry}\r\n`);
        printPrompt();
      }
      return () => {
        listeners.delete(listener);
      };
    },
    resize(cols: number, rows: number): void {
      size = { cols, rows };
    },
    dispose(): void {
      closed = true;
      listeners.clear();
      historyListeners.clear();
    },
  };
}
