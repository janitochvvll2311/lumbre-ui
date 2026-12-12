import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getCodeHighlighters,
  registerCodeHighlighter,
  unregisterCodeHighlighter,
} from '../code/tokens.js';
import {
  getCodeEditorAdapters,
  registerCodeEditorAdapter,
  unregisterCodeEditorAdapter,
  type CodeEditorAdapter,
  type CodeEditorAdapterContext,
  type CodeEditorSession,
} from './adapters.js';
import { LmCodeEditor } from './code-editor.js';

function createEditor(options: Partial<LmCodeEditor> = {}): LmCodeEditor {
  const editor = document.createElement('lm-code-editor') as LmCodeEditor;
  Object.assign(editor, options);
  document.body.append(editor);
  return editor;
}

function shadow(editor: LmCodeEditor): ShadowRoot {
  if (!editor.shadowRoot) throw new Error('Missing shadow root');
  return editor.shadowRoot;
}

function textareaOf(editor: LmCodeEditor): HTMLTextAreaElement {
  const textarea = shadow(editor).querySelector<HTMLTextAreaElement>('textarea');
  if (!textarea) throw new Error('Missing textarea');
  return textarea;
}

function mockAdapter(id = 'mock'): {
  adapter: CodeEditorAdapter;
  mount: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
} {
  const destroy = vi.fn();
  const mount = vi.fn((host: HTMLElement, context: CodeEditorAdapterContext) => {
    const area = document.createElement('textarea');
    area.value = context.value;
    host.append(area);
    area.addEventListener('input', () => context.emitInput(area.value));
    const session: CodeEditorSession = {
      setValue: (value) => {
        area.value = value;
      },
      getValue: () => area.value,
      setReadOnly: (readOnly) => {
        area.readOnly = readOnly;
      },
      focus: () => area.focus(),
      destroy,
    };
    return session;
  });

  return { adapter: { id, mount }, mount, destroy };
}

afterEach(() => {
  document.body.replaceChildren();
  for (const entry of getCodeHighlighters()) unregisterCodeHighlighter(entry.id);
  for (const entry of getCodeEditorAdapters()) unregisterCodeEditorAdapter(entry.id);
  vi.restoreAllMocks();
});

describe('lm-code-editor', () => {
  it('renders a textarea, language and status', async () => {
    const editor = createEditor({ value: 'const answer = 42;', language: 'typescript' });
    await editor.updateComplete;

    expect(textareaOf(editor).value).toBe('const answer = 42;');
    expect(shadow(editor).querySelector('[part~="status-language"]')?.textContent).toContain(
      'TypeScript',
    );
    expect(shadow(editor).querySelector('[part~="status-position"]')?.textContent).toContain(
      'Ln 1, Col 1',
    );
  });

  it('updates value, dirty state and emits lm-input', async () => {
    const editor = createEditor({ value: 'a' });
    await editor.updateComplete;
    const listener = vi.fn();
    editor.addEventListener('lm-input', listener);

    const textarea = textareaOf(editor);
    textarea.value = 'a\nb';
    textarea.selectionStart = 2;
    textarea.selectionEnd = 2;
    textarea.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await editor.updateComplete;

    expect(editor.value).toBe('a\nb');
    expect(editor.dirty).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);
    expect((listener.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
      value: 'a\nb',
      dirty: true,
    });
    expect(shadow(editor).querySelector('[part~="dirty"]')).not.toBeNull();
    expect(editor.selection.line).toBe(2);
    expect(editor.selection.column).toBe(1);
  });

  it('emits lm-change and lm-save', async () => {
    const editor = createEditor({ value: 'a' });
    await editor.updateComplete;
    const change = vi.fn();
    const save = vi.fn();
    editor.addEventListener('lm-change', change);
    editor.addEventListener('lm-save', save);

    const textarea = textareaOf(editor);
    textarea.value = 'b';
    textarea.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    textarea.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 's',
        ctrlKey: true,
        bubbles: true,
        composed: true,
      }),
    );

    expect(change).toHaveBeenCalledTimes(1);
    expect((change.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({ value: 'b' });
    expect(save).toHaveBeenCalledTimes(1);
    expect((save.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({ value: 'b' });
  });

  it('indents and outdents with Tab', async () => {
    const editor = createEditor({ value: 'a', indentSize: 2 });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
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
    expect(editor.dirty).toBe(true);

    textarea.selectionStart = 2;
    textarea.selectionEnd = 2;
    textarea.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey: true,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await editor.updateComplete;

    expect(editor.value).toBe('a');
  });

  it('respects the focus tab behavior', async () => {
    const editor = createEditor({ value: 'a', tabBehavior: 'focus' });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.selectionStart = 0;

    const event = new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    textarea.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(editor.value).toBe('a');
  });

  it('does not indent when read-only', async () => {
    const editor = createEditor({ value: 'a', readonly: true });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.selectionStart = 0;

    textarea.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Tab',
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );

    expect(textarea.readOnly).toBe(true);
    expect(editor.value).toBe('a');
  });

  it('renders a highlighted overlay when a highlighter is registered', async () => {
    registerCodeHighlighter({
      id: 'test',
      languages: ['typescript'],
      tokenize: () => [
        [
          { type: 'keyword', value: 'const' },
          { type: 'plain', value: ' answer = 42;' },
        ],
      ],
    });

    const editor = createEditor({ value: 'const answer = 42;', language: 'typescript' });
    await editor.updateComplete;

    expect(shadow(editor).querySelector('.token-keyword')?.textContent).toBe('const');
    expect(shadow(editor).querySelector('[part~="highlight"]')).not.toBeNull();
    expect(shadow(editor).querySelector('.code-surface')?.classList.contains('has-highlight')).toBe(
      true,
    );
  });

  it('disables the overlay and gutter when wrapping', async () => {
    registerCodeHighlighter({
      id: 'test',
      languages: ['typescript'],
      tokenize: (code) =>
        code.split('\n').map((line) => (line ? [{ type: 'plain', value: line }] : [])),
    });

    const editor = createEditor({
      value: 'a\nb',
      language: 'typescript',
      lineNumbers: true,
      wrap: true,
    });
    await editor.updateComplete;

    expect(shadow(editor).querySelector('[part~="highlight"]')).toBeNull();
    expect(shadow(editor).querySelector('[part~="gutter"]')).toBeNull();
  });

  it('resets to the initial value and clears dirty', async () => {
    const editor = createEditor({ value: 'initial' });
    await editor.updateComplete;
    editor.value = 'changed';
    editor.dirty = true;
    await editor.updateComplete;

    editor.reset();
    await editor.updateComplete;

    expect(editor.value).toBe('initial');
    expect(editor.dirty).toBe(false);
    expect(textareaOf(editor).value).toBe('initial');
  });

  it('marks dirty when the value changes programmatically', async () => {
    const editor = createEditor({ value: 'a' });
    await editor.updateComplete;

    editor.value = 'b';
    await editor.updateComplete;

    expect(editor.dirty).toBe(true);
  });

  it('clears dirty when the application saves', async () => {
    const editor = createEditor({ value: 'a' });
    await editor.updateComplete;
    editor.value = 'b';
    editor.dirty = true;
    await editor.updateComplete;

    editor.dirty = false;
    await editor.updateComplete;

    expect(editor.dirty).toBe(false);
    expect(editor.value).toBe('b');
  });

  it('reports errors for an unknown adapter and falls back to the textarea', async () => {
    const editor = createEditor({ value: 'a', adapter: 'missing' });
    await editor.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await editor.updateComplete;

    expect(textareaOf(editor).value).toBe('a');
    expect(shadow(editor).querySelector('[part~="message"]')?.textContent).toContain(
      'Editor engine unavailable',
    );
  });

  it('mounts and destroys an external adapter', async () => {
    const { adapter, mount, destroy } = mockAdapter();
    registerCodeEditorAdapter(adapter);

    const editor = createEditor({ value: 'a', adapter: adapter.id });
    await editor.updateComplete;
    await vi.waitFor(() => expect(mount).toHaveBeenCalledTimes(1));

    const host = shadow(editor).querySelector<HTMLElement>('[part~="engine"]');
    const area = host?.querySelector('textarea');
    if (!area) throw new Error('Missing adapter textarea');
    expect(area.value).toBe('a');

    area.value = 'from adapter';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    await editor.updateComplete;

    expect(editor.value).toBe('from adapter');
    expect(editor.dirty).toBe(true);

    editor.adapter = '';
    await editor.updateComplete;
    await vi.waitFor(() => expect(destroy).toHaveBeenCalledTimes(1));
  });

  it('falls back to the textarea when an adapter rejects', async () => {
    registerCodeEditorAdapter({
      id: 'broken',
      mount: vi.fn().mockRejectedValue(new Error('boom')),
    });

    const editor = createEditor({ value: 'a', adapter: 'broken' });
    await editor.updateComplete;
    await vi.waitFor(() =>
      expect(shadow(editor).querySelector('[part~="message"]')?.textContent).toContain(
        'Editor engine unavailable',
      ),
    );
    await editor.updateComplete;

    expect(textareaOf(editor).value).toBe('a');
  });

  it('keeps the value across a detach and reattach', async () => {
    const editor = createEditor({ value: 'a' });
    await editor.updateComplete;
    textareaOf(editor).value = 'b';
    textareaOf(editor).dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await editor.updateComplete;

    editor.remove();
    document.body.append(editor);
    await editor.updateComplete;

    expect(editor.value).toBe('b');
    expect(textareaOf(editor).value).toBe('b');
  });
});
