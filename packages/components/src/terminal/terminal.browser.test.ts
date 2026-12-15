import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './terminal.js';
import { createTerminalSimulator } from './simulator.js';
import type { LmTerminal } from './terminal.js';
import { terminalStyles } from './terminal.styles.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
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

  it('supports localized labels, RTL, mobile widths and forced-colors styling', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const main = document.createElement('main');
    document.body.append(main);
    const terminal = document.createElement('lm-terminal') as LmTerminal;
    terminal.transport = createTerminalSimulator({ ansi: false, banner: ['Listo'] });
    main.append(terminal);
    await terminal.updateComplete;

    expect(terminal.shadowRoot?.querySelector('[part~="base"]')?.getAttribute('aria-label')).toBe(
      'Terminal',
    );
    expect(terminal.matches(':dir(rtl)')).toBe(true);
    expect(terminal.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = terminalStyles.cssText;
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
