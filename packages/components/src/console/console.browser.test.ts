import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './console.js';
import type { LmConsole } from './console.js';
import { consoleStyles } from './console.styles.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-console in the browser', () => {
  it('has no axe violations with every level', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const output = document.createElement('lm-console') as LmConsole;
    output.lines = [
      { text: 'Info line', level: 'info' },
      { text: 'Success line', level: 'success' },
      { text: 'Warning line', level: 'warning' },
      { text: 'Error line', level: 'error' },
    ];
    main.append(output);
    await output.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await expectAxeClean();
    }
  });

  it('scrolls to the newest line and keeps the region focusable', async () => {
    const main = document.createElement('main');
    document.body.append(main);
    const output = document.createElement('lm-console') as LmConsole;
    output.maxLines = 50;
    main.append(output);
    await output.updateComplete;

    for (let index = 0; index < 50; index += 1) output.write(`line ${index}`);
    await output.updateComplete;

    const base = output.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
    const viewport = output.shadowRoot
      ?.querySelector('lm-scrollbar')
      ?.shadowRoot?.querySelector<HTMLElement>('[part~="viewport"]');
    expect(base?.getAttribute('role')).toBe('log');
    expect(viewport?.getAttribute('tabindex')).toBe('0');
    expect(viewport?.scrollTop).toBeGreaterThan(0);
  });

  it('updates localized labels/levels and supports RTL, mobile widths and forced colors', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const main = document.createElement('main');
    document.body.append(main);
    const output = document.createElement('lm-console') as LmConsole;
    main.append(output);
    await output.updateComplete;

    expect(output.shadowRoot?.querySelector('[part~="base"]')?.getAttribute('aria-label')).toBe(
      'Console output',
    );
    expect(output.shadowRoot?.querySelector('[part~="empty"]')?.textContent).toContain(
      'No output yet',
    );

    await configureLumbreLocalization({ locale: 'es' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await output.updateComplete;
    expect(output.shadowRoot?.querySelector('[part~="base"]')?.getAttribute('aria-label')).toBe(
      'Salida de consola',
    );
    expect(output.shadowRoot?.querySelector('[part~="empty"]')?.textContent).toContain(
      'Sin salida todavía',
    );

    output.lines = [
      { text: 'ok', level: 'success' },
      { text: 'careful', level: 'warning' },
      { text: 'broken', level: 'error' },
    ];
    await output.updateComplete;
    const text = output.shadowRoot?.textContent ?? '';
    expect(text).toContain('Éxito:');
    expect(text).toContain('Aviso:');
    expect(text).toContain('Error:');
    expect(output.matches(':dir(rtl)')).toBe(true);
    expect(output.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = consoleStyles.cssText;
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
