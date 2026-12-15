import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './editor.js';
import type { LmEditor } from './editor.js';
import { editorShellStyles } from './editor-shell.styles.js';
import { editorStyles } from './editor.styles.js';

function createEditor(): LmEditor {
  const main = document.createElement('main');
  main.style.inlineSize = '520px';
  const editor = document.createElement('lm-editor') as LmEditor;
  editor.label = 'Editor demo';

  const header = document.createElement('strong');
  header.slot = 'header';
  header.textContent = 'main.ts';

  const toolbar = document.createElement('div');
  toolbar.slot = 'toolbar';
  toolbar.textContent = 'Toolbar';

  const surface = document.createElement('div');
  surface.slot = 'surface';
  surface.contentEditable = 'true';
  surface.textContent = 'Custom surface content';

  const status = document.createElement('span');
  status.slot = 'status';
  status.textContent = 'Ready';

  editor.append(header, toolbar, surface, status);
  main.append(editor);
  document.body.append(main);
  return editor;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-editor in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await editor.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await editor.updateComplete;
      await expectAxeClean();
    }
  });

  it('has no axe violations with loading and error states', async () => {
    const editor = createEditor();
    editor.loading = true;
    editor.error = 'Engine crashed';
    await editor.updateComplete;

    await expectAxeClean();
  });

  it('emits lm-save from the custom surface', async () => {
    const editor = createEditor();
    await editor.updateComplete;

    const surface = editor.querySelector<HTMLElement>('[slot="surface"]');
    if (!surface) throw new Error('Missing surface');

    const listener = vi.fn();
    editor.addEventListener('lm-save', listener);
    surface.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 's',
        ctrlKey: true,
        bubbles: true,
        composed: true,
      }),
    );

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('has no axe violations in RTL', async () => {
    document.documentElement.dir = 'rtl';
    const editor = createEditor();
    await editor.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await editor.updateComplete;

    await expectAxeClean();
  });

  it('localizes loading state and supports RTL, mobile widths and shell accessibility CSS', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const editor = createEditor();
    const main = editor.parentElement;
    if (main) main.style.inlineSize = '100%';
    editor.loading = true;
    editor.error = 'Fallo del motor';
    await editor.updateComplete;

    expect(editor.matches(':dir(rtl)')).toBe(true);
    expect(editor.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    expect(editor.shadowRoot?.querySelector('[part~="loading"]')?.textContent).toContain(
      'Cargando',
    );
    const alert = editor.shadowRoot?.querySelector('[part~="message"]');
    expect(alert?.getAttribute('role')).toBe('alert');
    expect(alert?.textContent).toContain('Fallo del motor');

    const shell = editorShellStyles.cssText;
    expect(shell).toContain('padding-inline');
    expect(shell).toContain('margin-inline-start');
    expect(shell).toContain('prefers-reduced-motion: reduce');
    expect(shell).toContain('forced-colors: active');
    expect(shell).toContain('CanvasText');
    expect(shell).toContain('Highlight');
    expect(editorStyles.cssText).toContain('padding: var(--lm-editor-padding)');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
