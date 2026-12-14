import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './terminal.js';
import { createTerminalSimulator } from './simulator.js';
import type { LmTerminal } from './terminal.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-terminal in the browser', () => {
  it('has no axe violations in both themes', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const terminal = document.createElement('lm-terminal') as LmTerminal;
    terminal.label = 'Simulated terminal';
    terminal.transport = createTerminalSimulator({
      ansi: false,
      banner: ['Ready'],
    });
    main.append(terminal);
    await terminal.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await expectAxeClean();
    }
  });

  it('streams output and focuses the text surface', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const terminal = document.createElement('lm-terminal') as LmTerminal;
    const simulator = createTerminalSimulator({ ansi: false, banner: ['Ready'] });
    terminal.transport = simulator;
    main.append(terminal);
    await terminal.updateComplete;

    terminal.write('help\r');
    await expect.poll(() => terminal.shadowRoot?.textContent ?? '').toContain('Simulated PTY');

    terminal.focus();
    const viewport = terminal.shadowRoot
      ?.querySelector('lm-scrollbar')
      ?.shadowRoot?.querySelector('[part~="viewport"]');
    expect(terminal.shadowRoot?.querySelector('lm-scrollbar')?.shadowRoot?.activeElement).toBe(
      viewport,
    );

    simulator.dispose();
  });
});
