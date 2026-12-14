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
import { syntaxDiagnostics } from './diagnostics/syntax.js';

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

const wait = (ms = 110) => new Promise((resolve) => setTimeout(resolve, ms));

async function typeInto(editor: LmCodeEditor, value: string, caret = value.length): Promise<void> {
  const textarea = textareaOf(editor);
  textarea.value = value;
  textarea.selectionStart = caret;
  textarea.selectionEnd = caret;
  textarea.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await editor.updateComplete;
  await wait();
  await editor.updateComplete;
}

function optionsOf(editor: LmCodeEditor): HTMLElement[] {
  return [...shadow(editor).querySelectorAll<HTMLElement>('[role="option"]')];
}

function eolSelectOf(editor: LmCodeEditor): HTMLSelectElement {
  const select = shadow(editor).querySelector<HTMLSelectElement>('select[part~="status-eol"]');
  if (!select) throw new Error('Missing line-ending selector');
  return select;
}

function indentSelectOf(editor: LmCodeEditor): HTMLSelectElement {
  const select = shadow(editor).querySelector<HTMLSelectElement>('select[part~="status-indent"]');
  if (!select) throw new Error('Missing indentation selector');
  return select;
}

function pressKey(target: HTMLElement, options: KeyboardEventInit): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    composed: true,
    cancelable: true,
    ...options,
  });
  target.dispatchEvent(event);
  return event;
}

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

  it('opens completions while typing and filters by the prefix', async () => {
    const completions = vi.fn(() => [
      { label: 'const', detail: 'keyword' },
      { label: 'continue' },
      { label: 'array' },
    ]);
    const editor = createEditor({ completions });
    await editor.updateComplete;

    await typeInto(editor, 'con');

    expect(completions).toHaveBeenCalledWith(
      expect.objectContaining({ value: 'con', position: 3, prefix: 'con' }),
    );
    expect(
      optionsOf(editor).map(
        (option) => option.querySelector('[part~="completion-label"]')?.textContent,
      ),
    ).toEqual(['const', 'continue']);
    const textarea = textareaOf(editor);
    const combobox = shadow(editor).querySelector('.editor');
    expect(combobox?.getAttribute('role')).toBe('combobox');
    expect(combobox?.getAttribute('aria-expanded')).toBe('true');
    expect(textarea.getAttribute('aria-autocomplete')).toBe('list');
    expect(textarea.getAttribute('aria-activedescendant')).toBeTruthy();
    expect(shadow(editor).querySelector('[part~="completion"]')?.hasAttribute('hidden')).toBe(
      false,
    );
  });

  it('opens with Ctrl+Space even after punctuation', async () => {
    const completions = vi.fn(() => [{ label: 'map' }, { label: 'filter' }]);
    const editor = createEditor({ completions });
    await editor.updateComplete;
    editor.value = 'items.';
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.selectionStart = 6;
    textarea.selectionEnd = 6;

    textarea.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', ctrlKey: true, bubbles: true, composed: true }),
    );
    await editor.updateComplete;
    await vi.waitFor(() => expect(optionsOf(editor)).toHaveLength(2));

    expect(completions).toHaveBeenCalledWith(
      expect.objectContaining({ value: 'items.', position: 6, prefix: '' }),
    );
  });

  it('accepts with Enter, emits the insert event and stays undo-friendly', async () => {
    const completions = vi.fn(() => [{ label: 'const' }, { label: 'continue' }]);
    const editor = createEditor({ completions });
    await editor.updateComplete;
    await typeInto(editor, 'con');
    const input = vi.fn();
    const inserted = vi.fn();
    editor.addEventListener('lm-input', input);
    editor.addEventListener('lm-completion-insert', inserted);

    textareaOf(editor).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }),
    );
    await editor.updateComplete;

    expect(editor.value).toBe('const');
    expect(editor.dirty).toBe(true);
    expect(textareaOf(editor).selectionStart).toBe(5);
    expect(optionsOf(editor)).toHaveLength(0);
    expect(input).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { value: 'const', dirty: true } }),
    );
    expect(inserted).toHaveBeenCalledWith(
      expect.objectContaining({
        detail: { item: { label: 'const' }, value: 'const', position: 5 },
      }),
    );
  });

  it('navigates with arrows, exposes aria-activedescendant and closes with Escape', async () => {
    const editor = createEditor({
      completions: () => [{ label: 'const' }, { label: 'continue' }],
    });
    await editor.updateComplete;
    await typeInto(editor, 'con');
    const textarea = textareaOf(editor);
    const first = textarea.getAttribute('aria-activedescendant');
    expect(first).toBeTruthy();

    textarea.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
    );
    await editor.updateComplete;
    expect(textarea.getAttribute('aria-activedescendant')).not.toBe(first);
    expect(optionsOf(editor)[1]?.getAttribute('aria-selected')).toBe('true');

    textarea.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }),
    );
    await editor.updateComplete;

    expect(editor.value).toBe('con');
    expect(shadow(editor).querySelector('.editor')?.getAttribute('aria-expanded')).toBe('false');
    expect(optionsOf(editor)).toHaveLength(0);
  });

  it('opens automatically after a trigger character with an empty prefix', async () => {
    const completions = vi.fn(() => [{ label: 'map' }]);
    const editor = createEditor({ completions });
    await editor.updateComplete;

    await typeInto(editor, 'items.');

    expect(completions).toHaveBeenCalledWith(expect.objectContaining({ prefix: '' }));
    expect(optionsOf(editor)).toHaveLength(1);
  });

  it('replaces an explicit range on accept', async () => {
    const editor = createEditor({
      completions: () => [{ label: 'abc', insertText: 'fn', range: { start: 0, end: 3 } }],
    });
    await editor.updateComplete;
    await typeInto(editor, 'abc');

    textareaOf(editor).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }),
    );
    await editor.updateComplete;

    expect(editor.value).toBe('fn');
  });

  it('ignores stale async responses', async () => {
    const pending: Array<{ prefix: string; resolve: (items: { label: string }[]) => void }> = [];
    const completions = vi.fn(
      (context: { prefix: string }) =>
        new Promise<{ label: string }[]>((resolve) => {
          pending.push({ prefix: context.prefix, resolve });
        }),
    );
    const editor = createEditor({ completions });
    await editor.updateComplete;

    await typeInto(editor, 'a');
    await typeInto(editor, 'ab');
    expect(pending.map((entry) => entry.prefix)).toEqual(['a', 'ab']);

    pending[1]!.resolve([{ label: 'abstract' }]);
    await vi.waitFor(() => expect(optionsOf(editor)).toHaveLength(1));
    pending[0]!.resolve([{ label: 'alpha' }]);
    await wait(0);
    await editor.updateComplete;

    expect(optionsOf(editor).map((option) => option.textContent?.trim())).toEqual(['abstract']);
  });

  it('does not request completions when read-only', async () => {
    const completions = vi.fn(() => [{ label: 'const' }]);
    const editor = createEditor({ completions, readonly: true });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.value = 'con';
    textarea.selectionStart = 3;
    textarea.selectionEnd = 3;
    textarea.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await wait();
    textarea.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', ctrlKey: true, bubbles: true, composed: true }),
    );
    await editor.updateComplete;

    expect(completions).not.toHaveBeenCalled();
    expect(optionsOf(editor)).toHaveLength(0);
  });

  it('closes completions when the provider is removed', async () => {
    const editor = createEditor({ completions: () => [{ label: 'const' }] });
    await editor.updateComplete;
    await typeInto(editor, 'con');
    expect(optionsOf(editor)).toHaveLength(1);

    editor.completions = undefined;
    await editor.updateComplete;

    expect(optionsOf(editor)).toHaveLength(0);
    expect(shadow(editor).querySelector('.editor')?.hasAttribute('role')).toBe(false);
  });

  it('renders diagnostics as underlined tokens and counts them', async () => {
    const diagnostics = vi.fn(() => [
      { message: 'Bad token', start: 0, end: 5 },
      { message: 'Suspicious', severity: 'warning' as const, start: 6, end: 7 },
    ]);
    const editor = createEditor({ value: 'const x = ;', language: 'typescript', diagnostics });
    await editor.updateComplete;

    await vi.waitFor(() =>
      expect(shadow(editor).querySelector('[part~="diagnostic-count"]')).not.toBeNull(),
    );
    const error = shadow(editor).querySelector('.diagnostic-error');
    expect(error?.textContent).toBe('const');
    expect(error?.getAttribute('title')).toBe('Bad token');
    expect(shadow(editor).querySelector('.diagnostic-warning')?.textContent).toBe('x');

    const counts = [...shadow(editor).querySelectorAll('[part~="diagnostic-count"]')].map(
      (element) => element.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(counts).toEqual(['Errors: 1', 'Warnings: 1']);
    expect(textareaOf(editor).getAttribute('aria-invalid')).toBe('true');
    expect(textareaOf(editor).getAttribute('aria-describedby')).toBeTruthy();
  });

  it('emits lm-diagnostic with normalized diagnostics', async () => {
    const listener = vi.fn();
    const editor = createEditor({
      value: 'abc',
      diagnostics: () => [{ message: 'Bad', start: 1, end: 99, severity: 'info' }],
    });
    editor.addEventListener('lm-diagnostic', listener);
    await editor.updateComplete;

    await vi.waitFor(() => expect(listener).toHaveBeenCalled());
    const detail = listener.mock.lastCall?.[0]?.detail as {
      diagnostics: Array<{ message: string; start: number; end: number }>;
    };
    expect(detail.diagnostics).toEqual([{ message: 'Bad', severity: 'info', start: 1, end: 3 }]);
  });

  it('ignores stale asynchronous diagnostics', async () => {
    const pending: Array<(items: Array<{ message: string; start: number; end: number }>) => void> =
      [];
    const diagnostics = vi.fn(
      () =>
        new Promise<Array<{ message: string; start: number; end: number }>>((resolve) => {
          pending.push(resolve);
        }),
    );
    const editor = createEditor({ value: 'a', diagnostics });
    await editor.updateComplete;
    editor.refreshDiagnostics();
    await vi.waitFor(() => expect(pending).toHaveLength(1));

    editor.value = 'ab';
    await editor.updateComplete;
    editor.refreshDiagnostics();
    await vi.waitFor(() => expect(pending).toHaveLength(2));

    pending[0]!([{ message: 'stale', start: 0, end: 1 }]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await editor.updateComplete;
    expect(shadow(editor).querySelector('[part~="diagnostic-count"]')).toBeNull();

    pending[1]!([]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await editor.updateComplete;
    expect(shadow(editor).querySelector('[part~="diagnostic-count"]')).toBeNull();
  });

  it('clears diagnostics when the provider is removed and refreshes on demand', async () => {
    const diagnostics = vi.fn(() => [{ message: 'Bad', start: 0, end: 1 }]);
    const editor = createEditor({ value: 'abc', diagnostics });
    await editor.updateComplete;
    await vi.waitFor(() =>
      expect(shadow(editor).querySelector('[part~="diagnostic-count"]')).not.toBeNull(),
    );

    diagnostics.mockReturnValue([]);
    editor.refreshDiagnostics();
    await vi.waitFor(() =>
      expect(shadow(editor).querySelector('[part~="diagnostic-count"]')).toBeNull(),
    );
    expect(textareaOf(editor).hasAttribute('aria-invalid')).toBe(false);

    diagnostics.mockReturnValue([{ message: 'Again', start: 0, end: 1 }]);
    editor.diagnostics = () => [{ message: 'Again', start: 0, end: 1 }];
    await editor.updateComplete;
    await vi.waitFor(() =>
      expect(shadow(editor).querySelector('[part~="diagnostic-count"]')).not.toBeNull(),
    );

    editor.diagnostics = undefined;
    await editor.updateComplete;
    await vi.waitFor(() =>
      expect(shadow(editor).querySelector('[part~="diagnostic-count"]')).toBeNull(),
    );
  });

  it('only reports counts in wrapped mode', async () => {
    const editor = createEditor({
      value: 'const x = (',
      language: 'typescript',
      wrap: true,
      diagnostics: () => [{ message: 'Open', start: 9, end: 10 }],
    });
    await editor.updateComplete;

    await vi.waitFor(() =>
      expect(shadow(editor).querySelector('[part~="diagnostic-count"]')).not.toBeNull(),
    );
    expect(shadow(editor).querySelector('.diagnostic-error')).toBeNull();
    expect(shadow(editor).querySelector('[part~="highlight"]')).toBeNull();
  });

  it('aligns underlines with CRLF values', async () => {
    const editor = createEditor({
      value: 'const a = 1;\r\nconst b = (2;\r\n',
      language: 'typescript',
      diagnostics: ({ value, language }) => syntaxDiagnostics(value, language),
    });
    await editor.updateComplete;

    await vi.waitFor(() =>
      expect(shadow(editor).querySelector('.diagnostic-error')).not.toBeNull(),
    );
    expect(shadow(editor).querySelector('.diagnostic-error')?.textContent).toBe('(');
  });

  it('ignores in-flight diagnostics from a replaced provider', async () => {
    let resolveFirst:
      ((items: Array<{ message: string; start: number; end: number }>) => void) | undefined;
    const editor = createEditor({
      value: 'a',
      diagnostics: () =>
        new Promise<Array<{ message: string; start: number; end: number }>>((resolve) => {
          resolveFirst = resolve;
        }),
    });
    await editor.updateComplete;
    editor.refreshDiagnostics();
    await vi.waitFor(() => expect(resolveFirst).toBeDefined());

    editor.diagnostics = () => [];
    await editor.updateComplete;

    resolveFirst!([{ message: 'stale', start: 0, end: 1 }]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await editor.updateComplete;
    expect(shadow(editor).querySelector('[part~="diagnostic-count"]')).toBeNull();
  });

  it('detects and selects the line ending in the value', async () => {
    const editor = createEditor({ value: 'a\r\nb' });
    await editor.updateComplete;

    expect(editor.lineEnding).toBe('crlf');
    expect(eolSelectOf(editor).value).toBe('crlf');
  });

  it('converts the whole file from the status selector', async () => {
    const editor = createEditor({ value: 'a\nb\nc' });
    await editor.updateComplete;
    const input = vi.fn();
    const eolChange = vi.fn();
    editor.addEventListener('lm-input', input);
    editor.addEventListener('lm-eol-change', eolChange);

    const select = eolSelectOf(editor);
    select.value = 'crlf';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await editor.updateComplete;

    expect(editor.value).toBe('a\r\nb\r\nc');
    expect(editor.dirty).toBe(true);
    expect(eolSelectOf(editor).value).toBe('crlf');
    expect((input.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      value: 'a\r\nb\r\nc',
      dirty: true,
    });
    const detail = (eolChange.mock.lastCall?.[0] as CustomEvent).detail;
    expect(detail).toEqual({ eol: 'crlf', value: 'a\r\nb\r\nc' });
  });

  it('keeps the caret when converting line endings', async () => {
    const editor = createEditor({ value: 'one\ntwo\nthree' });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.selectionStart = 7;
    textarea.selectionEnd = 7;

    editor.setLineEnding('crlf');
    await editor.updateComplete;

    expect(textareaOf(editor).selectionStart).toBe(7);
  });

  it('disables the line-ending selector when read-only', async () => {
    const editor = createEditor({ value: 'a\nb', readonly: true });
    await editor.updateComplete;

    expect(eolSelectOf(editor).disabled).toBe(true);
  });

  it('auto-indents a new line after a block opener', async () => {
    const editor = createEditor({ value: 'function test() {', indentSize: 2 });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.focus();
    textarea.selectionStart = textarea.value.length;
    textarea.selectionEnd = textarea.value.length;

    const event = pressKey(textarea, { key: 'Enter' });
    await editor.updateComplete;

    expect(event.defaultPrevented).toBe(true);
    expect(editor.value).toBe('function test() {\n  ');
  });

  it('copies the current indentation for a new line', async () => {
    const editor = createEditor({ value: '  const value = 1;', indentSize: 2 });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.focus();
    textarea.selectionStart = textarea.value.length;
    textarea.selectionEnd = textarea.value.length;

    pressKey(textarea, { key: 'Enter' });
    await editor.updateComplete;

    expect(editor.value).toBe('  const value = 1;\n  ');
  });

  it('indents and outdents every selected line with Tab and Shift+Tab', async () => {
    const editor = createEditor({ value: 'a\nb', indentSize: 2 });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.focus();
    textarea.selectionStart = 0;
    textarea.selectionEnd = 3;

    const indent = pressKey(textarea, { key: 'Tab' });
    await editor.updateComplete;
    expect(indent.defaultPrevented).toBe(true);
    expect(editor.value).toBe('  a\n  b');

    textarea.selectionStart = 0;
    textarea.selectionEnd = editor.value.length;
    pressKey(textarea, { key: 'Tab', shiftKey: true });
    await editor.updateComplete;
    expect(editor.value).toBe('a\nb');
  });

  it('changes the indentation width from the status selector', async () => {
    const editor = createEditor({ value: 'a', indentSize: 2 });
    await editor.updateComplete;
    const select = indentSelectOf(editor);
    expect(select.value).toBe('2');
    expect([...select.options].map((option) => option.value)).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
    ]);

    const changes: number[] = [];
    editor.addEventListener('lm-indent-change', (event) => {
      changes.push((event as CustomEvent<{ size: number }>).detail.size);
    });

    select.value = '4';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await editor.updateComplete;
    expect(editor.indentSize).toBe(4);
    expect(changes).toEqual([4]);

    const textarea = textareaOf(editor);
    textarea.focus();
    textarea.selectionStart = 0;
    textarea.selectionEnd = 0;
    pressKey(textarea, { key: 'Tab' });
    await editor.updateComplete;
    expect(editor.value).toBe('    a');
  });

  it('normalizes out-of-range indentation widths', async () => {
    const editor = createEditor({ value: 'a' });
    editor.indentSize = 99;
    await editor.updateComplete;

    expect(indentSelectOf(editor).value).toBe('8');

    const textarea = textareaOf(editor);
    textarea.focus();
    textarea.selectionStart = 0;
    textarea.selectionEnd = 0;
    pressKey(textarea, { key: 'Tab' });
    await editor.updateComplete;
    expect(editor.value).toBe('        a');

    const invalid = createEditor({ value: 'a', indentSize: Number.NaN });
    await invalid.updateComplete;
    expect(indentSelectOf(invalid).value).toBe('2');
  });

  it('disables the indentation selector when read-only', async () => {
    const editor = createEditor({ value: 'a', readonly: true });
    await editor.updateComplete;

    expect(indentSelectOf(editor).disabled).toBe(true);
  });

  it('keeps the remainder on the next line when Enter splits a line', async () => {
    const editor = createEditor({ value: '  a b', indentSize: 2 });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.focus();
    textarea.selectionStart = 3;
    textarea.selectionEnd = 3;

    pressKey(textarea, { key: 'Enter' });
    await editor.updateComplete;

    expect(editor.value).toBe('  a\n   b');
  });

  it('leaves Tab to the browser with tab-behavior focus', async () => {
    const editor = createEditor({ value: 'a', tabBehavior: 'focus' });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.focus();
    textarea.selectionStart = 0;
    textarea.selectionEnd = 0;

    const event = pressKey(textarea, { key: 'Tab' });
    await editor.updateComplete;

    expect(event.defaultPrevented).toBe(false);
    expect(editor.value).toBe('a');
  });

  it('undoes and redoes programmatic edits when history is enabled', async () => {
    const editor = createEditor({ history: true });
    await editor.updateComplete;

    editor.value = 'const a = 1;';
    await editor.updateComplete;
    expect(editor.canUndo).toBe(true);

    editor.undo();
    await editor.updateComplete;

    expect(editor.value).toBe('');
    expect(editor.canRedo).toBe(true);

    editor.redo();
    await editor.updateComplete;

    expect(editor.value).toBe('const a = 1;');
  });

  it('keeps the native undo path when history is disabled', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    editor.value = 'text';
    await editor.updateComplete;

    const changes = vi.fn();
    editor.addEventListener('lm-history-change', changes);
    editor.undo();
    await editor.updateComplete;

    expect(editor.history).toBe(false);
    expect(editor.canUndo).toBe(false);
    expect(editor.value).toBe('text');
    expect(changes).not.toHaveBeenCalled();
  });

  it('coalesces a typing burst into one undo step', async () => {
    const editor = createEditor({ history: true });
    await editor.updateComplete;
    const textarea = textareaOf(editor);

    for (const value of ['a', 'ab', 'abc']) {
      textarea.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, composed: true }));
      textarea.value = value;
      textarea.selectionStart = value.length;
      textarea.selectionEnd = value.length;
      textarea.dispatchEvent(
        new InputEvent('input', {
          data: value.slice(-1),
          inputType: 'insertText',
          bubbles: true,
          composed: true,
        }),
      );
      await editor.updateComplete;
    }

    editor.undo();
    await editor.updateComplete;

    expect(editor.value).toBe('');
  });

  it('restores the caret with the snapshot when undoing', async () => {
    const editor = createEditor({ history: true, value: 'abc' });
    await editor.updateComplete;
    const textarea = textareaOf(editor);
    textarea.selectionStart = 3;
    textarea.selectionEnd = 3;
    textarea.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, composed: true }));
    textarea.value = 'abcd';
    textarea.selectionStart = 4;
    textarea.selectionEnd = 4;
    textarea.dispatchEvent(
      new InputEvent('input', {
        data: 'd',
        inputType: 'insertText',
        bubbles: true,
        composed: true,
      }),
    );
    await editor.updateComplete;

    editor.undo();
    await editor.updateComplete;
    await editor.updateComplete;

    expect(editor.value).toBe('abc');
    expect(textareaOf(editor).selectionStart).toBe(3);
    expect(textareaOf(editor).selectionEnd).toBe(3);
  });

  it('handles the undo and redo shortcuts and reports availability', async () => {
    const editor = createEditor({ history: true, value: 'a' });
    await editor.updateComplete;
    editor.value = 'ab';
    await editor.updateComplete;
    const changes = vi.fn();
    editor.addEventListener('lm-history-change', changes);
    const textarea = textareaOf(editor);

    const undo = pressKey(textarea, { key: 'z', ctrlKey: true });
    await editor.updateComplete;

    expect(undo.defaultPrevented).toBe(true);
    expect(editor.value).toBe('a');
    expect(changes).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { canUndo: false, canRedo: true } }),
    );

    pressKey(textarea, { key: 'z', ctrlKey: true, shiftKey: true });
    await editor.updateComplete;

    expect(editor.value).toBe('ab');
    expect(editor.canUndo).toBe(true);
  });

  it('clears the history on reset', async () => {
    const editor = createEditor({ history: true });
    await editor.updateComplete;
    editor.value = 'changed';
    await editor.updateComplete;
    expect(editor.canUndo).toBe(true);

    editor.reset();
    await editor.updateComplete;

    expect(editor.value).toBe('');
    expect(editor.canUndo).toBe(false);
    expect(editor.canRedo).toBe(false);
  });
});
