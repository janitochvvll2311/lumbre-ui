import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getCodeHighlighters,
  registerCodeHighlighter,
  unregisterCodeHighlighter,
} from './tokens.js';
import { LmCode } from './code.js';

function createCode(options: Partial<LmCode> = {}): LmCode {
  const code = document.createElement('lm-code') as LmCode;
  Object.assign(code, options);
  document.body.append(code);
  return code;
}

function shadow(code: LmCode): ShadowRoot {
  if (!code.shadowRoot) throw new Error('Missing shadow root');
  return code.shadowRoot;
}

function stubClipboard(writeText: (text: string) => Promise<void>): void {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });
}

afterEach(() => {
  document.body.replaceChildren();
  for (const entry of getCodeHighlighters()) unregisterCodeHighlighter(entry.id);
  vi.restoreAllMocks();
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, 'clipboard');
});

describe('lm-code', () => {
  it('renders plain text without a highlighter', async () => {
    const code = createCode({ code: 'const answer = 42;', language: 'typescript' });
    await code.updateComplete;

    expect(shadow(code).textContent).toContain('const answer = 42;');
    expect(shadow(code).querySelector('.token-keyword')).toBeNull();
    expect(shadow(code).querySelector('.language')?.textContent?.trim()).toBe('TypeScript');
  });

  it('hides the header for plaintext without copy', async () => {
    const code = createCode({ code: 'hello' });
    await code.updateComplete;

    expect(shadow(code).querySelector('[part="header"]')).toBeNull();
  });

  it('resolves the language from the file name', async () => {
    const code = createCode({ code: 'const a = 1;', name: 'src/main.ts' });
    await code.updateComplete;

    expect(code.resolvedLanguage).toBe('typescript');
    expect(shadow(code).querySelector('.language')?.textContent?.trim()).toBe('TypeScript');
  });

  it('does not read the file contents', async () => {
    const file = new File(['secret'], 'shown.ts', { type: 'text/plain' });
    const code = createCode({ code: 'shown', file });
    await code.updateComplete;

    expect(shadow(code).textContent).toContain('shown');
    expect(shadow(code).textContent).not.toContain('secret');
    expect(code.resolvedLanguage).toBe('typescript');
  });

  it('renders tokens from a registered highlighter', async () => {
    registerCodeHighlighter({
      id: 'test',
      languages: ['typescript'],
      tokenize: () => [
        [
          { type: 'keyword', value: 'const' },
          { type: 'plain', value: ' answer = ' },
          { type: 'number', value: '42' },
          { type: 'plain', value: ';' },
        ],
      ],
    });

    const code = createCode({ code: 'const answer = 42;', language: 'typescript' });
    await code.updateComplete;

    expect(shadow(code).querySelector('.token-keyword')?.textContent).toBe('const');
    expect(shadow(code).querySelector('.token-number')?.textContent).toBe('42');
  });

  it('falls back to plain text when a highlighter corrupts the source', async () => {
    registerCodeHighlighter({
      id: 'broken',
      languages: ['typescript'],
      tokenize: () => [[{ type: 'keyword', value: 'wrong' }]],
    });

    const code = createCode({ code: 'const answer = 42;', language: 'typescript' });
    await code.updateComplete;

    expect(shadow(code).querySelector('.token-keyword')).toBeNull();
    expect(shadow(code).textContent).toContain('const answer = 42;');
  });

  it('renders a line-number gutter and hides it when wrapped', async () => {
    const code = createCode({ code: 'a\nb\nc', lineNumbers: true });
    await code.updateComplete;

    expect(shadow(code).querySelectorAll('.gutter-line')).toHaveLength(3);

    code.wrap = true;
    await code.updateComplete;

    expect(shadow(code).querySelector('[part="gutter"]')).toBeNull();
  });

  it('copies the source and emits lm-copy', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard(writeText);

    const code = createCode({ code: 'const answer = 42;', language: 'typescript', copy: true });
    await code.updateComplete;

    const button = shadow(code).querySelector<HTMLButtonElement>('[part="copy"]');
    if (!button) throw new Error('Missing copy button');

    const listener = vi.fn();
    code.addEventListener('lm-copy', listener);
    button.click();
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith('const answer = 42;'));
    await vi.waitFor(() => expect(button.textContent?.trim()).toBe('Copied'));

    expect(listener).toHaveBeenCalledTimes(1);
    expect((listener.mock.calls[0]?.[0] as CustomEvent<{ text: string }>).detail.text).toBe(
      'const answer = 42;',
    );
  });

  it('emits lm-copy-error when copying fails', async () => {
    stubClipboard(vi.fn().mockRejectedValue(new Error('denied')));

    const code = createCode({ code: 'secret', copy: true });
    await code.updateComplete;

    const button = shadow(code).querySelector<HTMLButtonElement>('[part="copy"]');
    if (!button) throw new Error('Missing copy button');

    const listener = vi.fn();
    code.addEventListener('lm-copy-error', listener);
    button.click();
    await vi.waitFor(() => expect(listener).toHaveBeenCalledTimes(1));

    expect((listener.mock.calls[0]?.[0] as CustomEvent<{ text: string }>).detail.text).toBe(
      'secret',
    );
    expect(button.textContent?.trim()).toBe('Copy');
  });

  it('escapes source text instead of injecting HTML', async () => {
    const source = '<script>alert(1)</script>';
    const code = createCode({ code: source });
    await code.updateComplete;

    expect(shadow(code).querySelector('script')).toBeNull();
    expect(shadow(code).textContent).toContain(source);
  });

  it('labels the scroll region when asked and keeps it keyboard scrollable', async () => {
    const plain = createCode({ code: 'a' });
    await plain.updateComplete;
    const unfocusable = shadow(plain).querySelector('lm-scrollbar');
    expect(unfocusable?.getAttribute('label')).toBe('');
    expect((unfocusable as HTMLElement & { focusable: boolean }).focusable).toBe(true);

    plain.label = 'Example code';
    await plain.updateComplete;
    const scroller = shadow(plain).querySelector('lm-scrollbar');
    expect(scroller?.getAttribute('label')).toBe('Example code');
    expect((scroller as HTMLElement & { focusable: boolean }).focusable).toBe(true);
  });

  it('resets the copied state when the code changes', async () => {
    stubClipboard(vi.fn().mockResolvedValue(undefined));

    const code = createCode({ code: 'one', copy: true });
    await code.updateComplete;

    const button = shadow(code).querySelector<HTMLButtonElement>('[part="copy"]');
    if (!button) throw new Error('Missing copy button');
    button.click();
    await vi.waitFor(() => expect(button.textContent?.trim()).toBe('Copied'));

    code.code = 'two';
    await code.updateComplete;
    expect(button.textContent?.trim()).toBe('Copy');
  });
});
