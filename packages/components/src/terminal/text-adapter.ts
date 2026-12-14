import '../scrollbar/scrollbar.js';
import type { TerminalAdapter, TerminalAdapterSession } from './terminal-types.js';

/**
 * Built-in fallback adapter: plain text, no ANSI parsing and no input.
 *
 * It appends every chunk as text in a scrollable `<pre>`, so a transport can be
 * inspected without pulling an emulator. Chunks are appended as new text nodes
 * so a live region announces only the new output. Control sequences such as
 * `\r` or `\b` are shown literally; use the xterm adapter for real PTY streams.
 */
export function textAdapter(): TerminalAdapter {
  return {
    id: 'text',
    mount(host): TerminalAdapterSession {
      const scroller = document.createElement('lm-scrollbar');
      scroller.className = 'scroller';
      scroller.setAttribute('part', 'scroller');

      const output = document.createElement('pre');
      output.className = 'output';
      output.setAttribute('part', 'output');
      output.setAttribute('role', 'log');
      output.setAttribute('aria-live', 'polite');
      scroller.append(output);
      host.append(scroller);

      return {
        write(data: string): void {
          if (!data) return;
          output.append(document.createTextNode(data));
          scroller.scrollToEnd();
        },
        clear(): void {
          output.replaceChildren();
        },
        focus(): void {
          scroller.focus();
        },
        dispose(): void {
          scroller.remove();
        },
      };
    },
  };
}
