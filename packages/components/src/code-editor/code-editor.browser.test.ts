import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import {
  getCodeHighlighters,
  registerCodeHighlighter,
  unregisterCodeHighlighter,
} from '../code/tokens.js';
import { withDocumentSymbols } from './document-symbols.js';
import { syntaxDiagnostics } from './diagnostics/syntax.js';
import './code-editor.js';
import type { LmCodeEditor } from './code-editor.js';
import { codeEditorStyles } from './code-editor.styles.js';
import { editorShellStyles } from '../editor/editor-shell.styles.js';

function createEditor(options: Partial<LmCodeEditor> = {}): LmCodeEditor {
  const main = document.createElement('main');
  main.style.inlineSize = '420px';
  const editor = document.createElement('lm-code-editor') as LmCodeEditor;
  editor.style.blockSize = '260px';
  Object.assign(editor, options);
  main.append(editor);
  document.body.append(main);
  return editor;
}

function textareaOf(editor: LmCodeEditor): HTMLTextAreaElement {
  const textarea = editor.shadowRoot?.querySelector<HTMLTextAreaElement>('textarea');
  if (!textarea) throw new Error('Missing textarea');
  return textarea;
}

function registerTestHighlighter(): void {
  registerCodeHighlighter({
    id: 'test',
    languages: ['typescript'],
    tokenize: (code) =>
      code.split('\n').map((line) =>
        line
          ? [
              { type: 'keyword', value: 'const' },
              { type: 'plain', value: line.slice(5) },
            ]
          : [],
      ),
  });
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  for (const entry of getCodeHighlighters()) unregisterCodeHighlighter(entry.id);
  resetViewport();
});

describe('lm-code-editor in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const editor = createEditor({
      value: 'const answer = 42;\nconsole.log(answer);',
      language: 'typescript',
      lineNumbers: true,
      label: 'Code editor demo',
    });
    await editor.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await editor.updateComplete;
      await expectAxeClean();
    }
  });

  it('has no axe violations in RTL', async () => {
    document.documentElement.dir = 'rtl';
    const editor = createEditor({
      value: 'const answer = 42;',
      language: 'typescript',
      lineNumbers: true,
      label: 'Editor en RTL',
    });
    await editor.updateComplete;

    await expectAxeClean();
  });

  it('has no axe violations with diagnostics in light and dark themes', async () => {
    const editor = createEditor({
      value: 'const answer = (1;',
      language: 'typescript',
      lineNumbers: true,
      label: 'Editor with diagnostics',
      diagnostics: (context) => syntaxDiagnostics(context.value, context.language),
    });
    await editor.updateComplete;
    await vi.waitFor(() =>
      expect(editor.shadowRoot?.querySelector('.diagnostic-error')).not.toBeNull(),
    );

    expect(textareaOf(editor).getAttribute('aria-invalid')).toBe('true');
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await editor.updateComplete;
      await expectAxeClean();
    }
  });

  it('aligns the gutter with the textarea line height', async () => {
    const editor = createEditor({
      value: 'a\nb\nc',
      lineNumbers: true,
    });
    await editor.updateComplete;

    const gutter = editor.shadowRoot?.querySelector<HTMLElement>('[part~="gutter"]');
    const lines = gutter?.querySelectorAll<HTMLElement>('.gutter-line');
    expect(lines).toHaveLength(3);

    const first = lines?.[0]?.getBoundingClientRect();
    const second = lines?.[1]?.getBoundingClientRect();
    const lineHeight = parseFloat(getComputedStyle(lines?.[0] ?? gutter!).lineHeight);
    expect(first?.height).toBeCloseTo(lineHeight, 0);
    expect((second?.top ?? 0) - (first?.top ?? 0)).toBeCloseTo(lineHeight, 0);
  });

  it('syncs the highlighted overlay with horizontal scrolling', async () => {
    registerTestHighlighter();
    const editor = createEditor({
      value: 'const ' + 'x'.repeat(200),
      language: 'typescript',
    });
    await editor.updateComplete;

    const textarea = textareaOf(editor);
    expect(textarea.scrollWidth).toBeGreaterThan(textarea.clientWidth);

    textarea.scrollLeft = 90;
    textarea.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => requestAnimationFrame(resolve));

    const highlight = editor.shadowRoot?.querySelector<HTMLElement>('[part~="highlight"]');
    expect(highlight?.style.transform).toContain('translate(-90px');
  });

  it('syncs the gutter with vertical scrolling', async () => {
    const editor = createEditor({
      value: Array.from({ length: 40 }, (_, index) => `line ${index + 1}`).join('\n'),
      lineNumbers: true,
    });
    await editor.updateComplete;

    const textarea = textareaOf(editor);
    expect(textarea.scrollHeight).toBeGreaterThan(textarea.clientHeight);

    textarea.scrollTop = 60;
    textarea.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => requestAnimationFrame(resolve));

    const track = editor.shadowRoot?.querySelector<HTMLElement>('[part~="gutter-track"]');
    expect(track?.style.transform).toBe('translateY(-60px)');
  });

  it('indents with Tab and updates the status position', async () => {
    const editor = createEditor({ value: 'a', indentSize: 2 });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.focus();
    textarea.selectionStart = 0;
    textarea.selectionEnd = 0;

    textarea.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Tab',
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await editor.updateComplete;

    expect(editor.value).toBe('  a');
    expect(editor.shadowRoot?.querySelector('[part~="status-position"]')?.textContent).toContain(
      'Ln 1, Col 3',
    );
  });

  it('hides the overlay and gutter when wrapping', async () => {
    registerTestHighlighter();
    const editor = createEditor({
      value: 'const ' + 'x'.repeat(200),
      language: 'typescript',
      lineNumbers: true,
      wrap: true,
    });
    await editor.updateComplete;

    expect(editor.shadowRoot?.querySelector('[part~="highlight"]')).toBeNull();
    expect(editor.shadowRoot?.querySelector('[part~="gutter"]')).toBeNull();
    expect(textareaOf(editor).scrollWidth).toBeLessThanOrEqual(textareaOf(editor).clientWidth + 2);
  });

  it('anchors the completion listbox to the caret and is axe clean', async () => {
    const editor = createEditor({
      value: 'const x\nobj.',
      completions: () => [{ label: 'map' }, { label: 'filter' }, { label: 'reduce' }],
    });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.focus();
    textarea.selectionStart = textarea.value.length;
    textarea.selectionEnd = textarea.value.length;

    textarea.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: ' ',
        ctrlKey: true,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await editor.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 150));
    await editor.updateComplete;

    const options = editor.shadowRoot?.querySelectorAll('[role="option"]') ?? [];
    expect(options).toHaveLength(3);
    expect(editor.shadowRoot?.querySelector('.editor')?.getAttribute('aria-expanded')).toBe('true');

    const popup = editor.shadowRoot?.querySelector<HTMLElement>('[part~="completion"]');
    const popupRect = popup?.getBoundingClientRect();
    const editorRect = editor.getBoundingClientRect();
    expect(popupRect?.width).toBeGreaterThan(0);
    expect(popupRect?.left).toBeGreaterThanOrEqual(editorRect.left - 1);
    expect(popupRect?.right).toBeLessThanOrEqual(editorRect.right + 1);

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await editor.updateComplete;
      await expectAxeClean();
    }
  });

  it('lists document symbols before provider items', async () => {
    const editor = createEditor({
      value: 'const answer = 42;\nconst second = answer;\n',
      language: 'typescript',
      completions: withDocumentSymbols(() => [{ label: 'const', kind: 'keyword' }]),
    });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.focus();
    textarea.selectionStart = textarea.value.length;
    textarea.selectionEnd = textarea.value.length;
    textarea.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: ' ',
        ctrlKey: true,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await editor.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 150));
    await editor.updateComplete;

    const labels = [
      ...(editor.shadowRoot?.querySelectorAll('[part~="completion-label"]') ?? []),
    ].map((element) => element.textContent?.trim());
    expect(labels.slice(0, 2)).toEqual(['answer', 'second']);
    expect(labels).toContain('const');
  });

  it('accepts a completion with the pointer and keeps textarea focus', async () => {
    const editor = createEditor({
      value: 'const x\nobj.',
      completions: () => [{ label: 'map' }, { label: 'filter' }],
    });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.focus();
    textarea.selectionStart = textarea.value.length;
    textarea.selectionEnd = textarea.value.length;
    textarea.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: ' ',
        ctrlKey: true,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await editor.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 150));
    await editor.updateComplete;

    const second = editor.shadowRoot?.querySelectorAll<HTMLElement>('[role="option"]')[1];
    if (!second) throw new Error('Missing completion option');
    second.dispatchEvent(
      new MouseEvent('mousedown', { bubbles: true, composed: true, cancelable: true }),
    );
    await editor.updateComplete;

    expect(editor.value).toBe('const x\nobj.filter');
    expect(editor.shadowRoot?.activeElement).toBe(textarea);
    expect(editor.shadowRoot?.querySelector('.editor')?.getAttribute('aria-expanded')).toBe(
      'false',
    );
  });

  it('localizes status controls and supports RTL, mobile widths and forced colors', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const editor = createEditor({
      value: 'const answer = (1;',
      language: 'typescript',
      lineNumbers: true,
      dirty: true,
      diagnostics: (context) => syntaxDiagnostics(context.value, context.language),
    });
    const main = editor.parentElement;
    if (main) main.style.inlineSize = '100%';
    await editor.updateComplete;
    await vi.waitFor(() =>
      expect(editor.shadowRoot?.querySelector('.diagnostic-error')).not.toBeNull(),
    );
    editor.dirty = true;
    await editor.updateComplete;

    const textarea = textareaOf(editor);
    expect(textarea.getAttribute('aria-label')).toBe('Editor de código');
    expect(
      editor.shadowRoot?.querySelector('[part~="status-eol"]')?.getAttribute('aria-label'),
    ).toBe('Fin de línea');
    expect(
      editor.shadowRoot?.querySelector('[part~="status-indent"]')?.getAttribute('aria-label'),
    ).toBe('Ancho de indentación');
    expect(editor.shadowRoot?.querySelector('.status-dirty')?.textContent).toContain(
      'Cambios sin guardar',
    );
    expect(editor.shadowRoot?.querySelector('.status-diagnostic')?.textContent).toContain(
      'Errores: 1',
    );
    expect(editor.matches(':dir(rtl)')).toBe(true);
    expect(editor.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const editorStyles = codeEditorStyles.cssText;
    expect(editorStyles).toContain('padding-inline');
    expect(editorStyles).toContain('forced-colors: active');
    expect(editorStyles).toContain('CanvasText');
    expect(editorStyles).toContain('HighlightText');
    expect(editorShellStyles.cssText).toContain('prefers-reduced-motion: reduce');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
