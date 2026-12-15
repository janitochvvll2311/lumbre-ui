import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './vector-editor.js';
import type { LmVectorEditor } from './vector-editor.js';
import { vectorEditorStyles } from './vector-editor.styles.js';
import { editorShellStyles } from '../editor/editor-shell.styles.js';

function createEditor(): LmVectorEditor {
  const editor = document.createElement('lm-vector-editor') as LmVectorEditor;
  editor.label = 'Shapes';
  editor.value = {
    width: 320,
    height: 200,
    objects: [
      { id: 'box', type: 'rect', x: 24, y: 24, width: 96, height: 64 },
      { id: 'oval', type: 'ellipse', x: 160, y: 80, width: 80, height: 48 },
    ],
  };
  const main = document.createElement('main');
  main.append(editor);
  document.body.append(main);
  return editor;
}

afterEach(() => {
  resetViewport();
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-vector-editor in the browser', () => {
  it('is axe clean in light and dark themes with a selection', async () => {
    const editor = createEditor();
    editor.select('box');
    await editor.updateComplete;
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await editor.updateComplete;
      await expectAxeClean();
    }
  });

  it('moves the selection with the keyboard and supports accessible focus', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    const canvas = editor.shadowRoot?.querySelector<HTMLElement>('[part~="canvas"]');
    canvas?.focus();
    expect(editor.shadowRoot?.activeElement).toBe(canvas);

    editor.select('box');
    canvas?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await editor.updateComplete;
    expect(editor.value.objects.find((object) => object.id === 'box')?.x).toBe(32);
  });

  it('does not overflow narrow containers or break RTL', async () => {
    setViewport('mobile');
    document.documentElement.dir = 'rtl';
    const host = document.createElement('div');
    host.style.maxInlineSize = '320px';
    const editor = createEditor();
    host.append(editor);
    document.body.append(host);
    await editor.updateComplete;
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
    expect(editor.getBoundingClientRect().width).toBeLessThanOrEqual(320);
  });

  it('localizes tools and empty/no-selection states in RTL', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const editor = createEditor();
    editor.label = '';
    editor.value = { width: 320, height: 200, objects: [] };
    await editor.updateComplete;

    expect(editor.matches(':dir(rtl)')).toBe(true);
    expect(editor.shadowRoot?.querySelector('[part~="canvas"]')?.getAttribute('aria-label')).toBe(
      'Lienzo vectorial',
    );
    expect(editor.shadowRoot?.querySelector('[part~="add-rect"]')?.textContent).toContain(
      'Añadir rectángulo',
    );
    expect(editor.shadowRoot?.querySelector('[part~="objects-panel"]')?.textContent).toContain(
      'Sin objetos',
    );
    expect(editor.shadowRoot?.querySelector('[part~="objects-panel"]')?.textContent).toContain(
      'Selecciona un objeto para editar sus propiedades',
    );
    expect(editor.shadowRoot?.querySelector('[part~="status-info"]')?.textContent).toContain(
      'Objetos:',
    );
    expect(editor.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = `${editorShellStyles.cssText}\n${vectorEditorStyles.cssText}`;
    expect(styles).toContain('container-type: inline-size');
    expect(styles).toContain('border-inline-start');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('prefers-reduced-motion: reduce');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
