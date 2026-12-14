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
 * and a few commands. Use it to validate a terminal adapter or transport
 * without a backend.
 */
export function createTerminalSimulator(options: TerminalSimulatorOptions = {}): TerminalSimulator {
  const prompt = options.prompt ?? '$ ';
  const ansi = options.ansi ?? true;
  const newline = ansi ? '\r\n' : '\n';
  const listeners = new Set<(data: string) => void>();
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
    else emit(`${newline}${prompt}${line}`);
  };

  const submit = (): void => {
    const submitted = line;
    line = '';
    emit(newline);
    if (!submitted.trim()) {
      printPrompt();
      return;
    }
    commands.push(submitted);
    const [command, ...rest] = submitted.trim().split(/\s+/);
    const argument = rest.join(' ');

    switch (command) {
      case 'help':
        for (const entry of HELP) emit(`${entry}${newline}`);
        break;
      case 'echo':
        emit(`${argument}${newline}`);
        break;
      case 'history':
        for (const [index, entry] of commands.entries()) {
          emit(`${color(ansi, 90, String(index + 1).padStart(3))}  ${entry}${newline}`);
        }
        break;
      case 'clear':
        if (ansi) emit('\u001b[2J\u001b[H');
        break;
      case 'exit':
        closed = true;
        emit(`${color(ansi, 90, 'Session closed.')}${newline}`);
        return;
      default:
        emit(`${color(ansi, 31, `sh: ${command}: command not found`)}${newline}`);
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
          emit(`^C${newline}`);
          printPrompt();
          index += 1;
          continue;
        }
        if (char === '\u007f' || char === '\b') {
          if (line.length > 0) {
            line = line.slice(0, -1);
            if (ansi) emit('\b \b');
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
        for (const entry of options.banner ?? []) emit(`${entry}${newline}`);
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
    },
  };
}
