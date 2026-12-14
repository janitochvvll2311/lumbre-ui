import type { TerminalAdapter, TerminalAdapterSession } from './terminal-types.js';

/**
 * Built-in fallback adapter: plain text, no ANSI parsing and no input.
 *
 * It renders every chunk as text in a scrollable `<pre>`, so a transport can be
 * inspected without pulling an emulator. Use the xterm adapter for interactive
 * ANSI sessions.
 */
export function textAdapter(): TerminalAdapter {
  return {
    id: 'text',
    mount(host): TerminalAdapterSession {
      const output = document.createElement('pre');
      output.className = 'output';
      output.setAttribute('part', 'output');
      output.setAttribute('role', 'log');
      output.setAttribute('aria-live', 'polite');
      output.tabIndex = -1;
      host.append(output);

      return {
        write(data: string): void {
          output.textContent = `${output.textContent ?? ''}${data}`;
          output.scrollTop = output.scrollHeight;
        },
        clear(): void {
          output.textContent = '';
        },
        focus(): void {
          output.focus();
        },
        dispose(): void {
          output.remove();
        },
      };
    },
  };
}
