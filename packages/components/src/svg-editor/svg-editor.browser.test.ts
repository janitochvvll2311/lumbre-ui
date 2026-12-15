import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './svg-editor.js';
import type { LmSvgEditor } from './svg-editor.js';
import { svgEditorStyles } from './svg-editor.styles.js';
import { editorShellStyles } from '../editor/editor-shell.styles.js';

function createEditor(): LmSvgEditor {
  const editor = document.createElement('lm-svg-editor') as LmSvgEditor;
  editor.label = 'Icon source';
  editor.value = '<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="8" /></svg>';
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

describe('lm-svg-editor in the browser', () => {
  it('is axe clean in light and dark themes', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await editor.updateComplete;
      await expectAxeClean();
    }
  });

  it('updates the sanitized preview and does not overflow narrow containers', async () => {
    setViewport('mobile');
    document.documentElement.dir = 'rtl';
    const host = document.createElement('div');
    host.style.maxInlineSize = '320px';
    const editor = createEditor();
    host.append(editor);
    document.body.append(host);
    await editor.updateComplete;

    const textarea = editor.shadowRoot
      ?.querySelector('lm-code-editor')
      ?.shadowRoot?.querySelector<HTMLTextAreaElement>('textarea');
    if (textarea) {
      textarea.value = '<svg><script>alert(1)</script><circle r="5" /></svg>';
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }
    await editor.updateComplete;
    const preview = editor.shadowRoot?.querySelector('lm-image-preview');
    await preview?.updateComplete;
    const src = preview?.shadowRoot?.querySelector<HTMLImageElement>('img')?.getAttribute('src');
    expect(src).toContain('circle');
    expect(decodeURIComponent(src ?? '')).not.toContain('script');
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
  });

  it('localizes the fallback preview name and supports RTL and shell accessibility CSS', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const editor = createEditor();
    const main = editor.parentElement;
    if (main) main.style.inlineSize = '100%';
    editor.label = '';
    await editor.updateComplete;

    const preview = editor.shadowRoot?.querySelector('lm-image-preview') as
      (HTMLElement & { updateComplete: Promise<unknown> }) | null;
    await preview?.updateComplete;
    expect(preview?.shadowRoot?.querySelector('img')?.getAttribute('alt')).toBe('Vista previa SVG');
    expect(editor.matches(':dir(rtl)')).toBe(true);
    expect(editor.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = `${editorShellStyles.cssText}\n${svgEditorStyles.cssText}`;
    expect(styles).toContain('container-type: inline-size');
    expect(styles).toContain('border-inline-end');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('prefers-reduced-motion: reduce');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
