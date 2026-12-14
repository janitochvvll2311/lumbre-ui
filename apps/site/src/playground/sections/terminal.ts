// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/switch';
import '@lumbre-ui/components/terminal';
import { createTerminalSimulator } from '@lumbre-ui/components/terminal';
import { xtermAdapter } from '@lumbre-ui/components/terminal/xterm';
import type { LmButton, LmSwitch, LmTerminal } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="terminal">
      <h2>Terminal</h2>
      <p class="muted">
        Simulated PTY rendered with the optional xterm adapter. Click the terminal and type
        <code>help</code>. The plain text view is read-only.
      </p>
      <div class="demo-controls" style="margin-block-start: var(--lm-space-4)">
        <lm-switch id="terminal-plain" label="Plain text view"></lm-switch>
        <lm-button id="terminal-help" variant="outline" size="sm">Help</lm-button>
        <lm-button id="terminal-clear" variant="outline" size="sm">Clear view</lm-button>
        <lm-button id="terminal-reconnect" variant="outline" size="sm">Reconnect</lm-button>
      </div>
      <lm-terminal
        id="terminal-demo"
        label="Simulated terminal"
        style="margin-block-start: var(--lm-space-4)"
      ></lm-terminal>
      <p id="terminal-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const terminalDemo = document.querySelector<LmTerminal>('#terminal-demo');
  const terminalStatus = document.querySelector<HTMLElement>('#terminal-status');
  const terminalPlain = document.querySelector<LmSwitch>('#terminal-plain');
  const terminalHelp = document.querySelector<LmButton>('#terminal-help');
  const terminalClear = document.querySelector<LmButton>('#terminal-clear');
  const terminalReconnect = document.querySelector<LmButton>('#terminal-reconnect');

  const terminalBanner = ['Simulated PTY ready. Type help.'];
  let terminalSimulator = createTerminalSimulator({ banner: terminalBanner });

  function connectTerminal(): void {
    if (!terminalDemo) return;
    const plain = terminalPlain?.checked ?? false;
    terminalSimulator.dispose();
    terminalSimulator = createTerminalSimulator({ ansi: !plain, banner: terminalBanner });
    terminalDemo.clear();
    terminalDemo.transport = terminalSimulator;
    terminalDemo.adapter = plain ? undefined : xtermAdapter();
    if (terminalStatus)
      terminalStatus.textContent = plain ? 'Plain text view' : 'Connecting xterm…';
  }

  function reportTerminal(): void {
    if (terminalStatus) {
      terminalStatus.textContent = `${terminalSimulator.commands.length} command(s) sent`;
    }
  }

  if (terminalDemo) {
    connectTerminal();
    terminalDemo.addEventListener('lm-terminal-ready', (event) => {
      const detail = (event as CustomEvent<{ adapter?: string }>).detail;
      if (terminalStatus) {
        const text = (detail.adapter ?? 'text') === 'text' ? ' (output only)' : '';
        terminalStatus.textContent = `Adapter ready: ${detail.adapter ?? 'text'}${text}`;
      }
    });
    terminalDemo.addEventListener('lm-terminal-error', (event) => {
      if (terminalStatus) {
        const detail = (event as CustomEvent<{ message: string }>).detail;
        terminalStatus.textContent = `Error: ${detail.message}`;
      }
    });

    terminalHelp?.addEventListener('click', () => {
      terminalDemo.write('help\r');
      reportTerminal();
    });

    terminalClear?.addEventListener('click', () => {
      terminalDemo.clear();
      if (terminalStatus) terminalStatus.textContent = 'View cleared';
    });

    terminalReconnect?.addEventListener('click', () => {
      connectTerminal();
    });

    terminalPlain?.addEventListener('lm-change', () => {
      connectTerminal();
    });
  }
}
