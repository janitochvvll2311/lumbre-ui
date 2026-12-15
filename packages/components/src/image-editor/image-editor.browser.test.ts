import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './image-editor.js';
import type { LmImageEditor } from './image-editor.js';
import { imageEditorStyles } from './image-editor.styles.js';
import { editorShellStyles } from '../editor/editor-shell.styles.js';

function createEditor(): LmImageEditor {
  const editor = document.createElement('lm-image-editor') as LmImageEditor;
  editor.label = 'Photo editor';
  editor.value = {
    src: 'data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22%3E%3Crect width=%2240%22 height=%2240%22 fill=%22%234666e0%22/%3E%3C/svg%3E',
    alt: 'Blue tile',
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

describe('lm-image-editor in the browser', () => {
  it('is axe clean in light and dark themes', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await editor.updateComplete;
      await expectAxeClean();
    }
  });

  it('updates preview styles and does not overflow narrow RTL containers', async () => {
    setViewport('mobile');
    document.documentElement.dir = 'rtl';
    const host = document.createElement('div');
    host.style.maxInlineSize = '320px';
    const editor = createEditor();
    host.append(editor);
    document.body.append(host);
    await editor.updateComplete;

    editor.rotate(90);
    await editor.updateComplete;
    const image = editor.shadowRoot?.querySelector<HTMLImageElement>('img');
    expect(image?.getAttribute('style')).toContain('rotate(90deg)');
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
    expect(editor.getBoundingClientRect().width).toBeLessThanOrEqual(320);
    const rotate = editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="rotate-left"]');
    expect(rotate?.getBoundingClientRect().height ?? 0).toBeGreaterThanOrEqual(44);
  });

  it('localizes controls and exposes empty, unsafe and readonly states', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    const editor = createEditor();
    const original = editor.value;
    await editor.updateComplete;

    expect(editor.matches(':dir(rtl)')).toBe(true);
    expect(editor.shadowRoot?.querySelector('[part~="rotate-left"]')?.textContent).toContain(
      'Girar a la izquierda',
    );
    expect(editor.shadowRoot?.querySelector('.panel-title')?.textContent).toContain('Ajustes');
    expect(editor.shadowRoot?.querySelector('[part~="brightness"]')?.textContent).toContain(
      'Brillo',
    );
    expect(
      editor.shadowRoot?.querySelector<HTMLSelectElement>('[part~="crop"] select option')
        ?.textContent,
    ).toContain('Completo');

    editor.readonly = true;
    await editor.updateComplete;
    expect(
      editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="rotate-left"]')?.disabled,
    ).toBe(true);
    expect(
      editor.shadowRoot?.querySelector<HTMLInputElement>('[part~="zoom"] input')?.disabled,
    ).toBe(true);
    editor.readonly = false;

    editor.value = { ...original, src: '' };
    await editor.updateComplete;
    expect(editor.shadowRoot?.querySelector('[part~="empty"]')?.textContent).toContain(
      'No hay imagen seleccionada',
    );

    editor.value = { ...original, src: 'javascript:alert(1)' };
    await editor.updateComplete;
    const alert = editor.shadowRoot?.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Origen de imagen no compatible');

    const styles = `${editorShellStyles.cssText}\n${imageEditorStyles.cssText}`;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('container-type: inline-size');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
