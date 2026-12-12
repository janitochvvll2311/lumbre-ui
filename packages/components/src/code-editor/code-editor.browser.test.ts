import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import {
  getCodeHighlighters,
  registerCodeHighlighter,
  unregisterCodeHighlighter,
} from '../code/tokens.js';
import './code-editor.js';
import type { LmCodeEditor } from './code-editor.js';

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
});
