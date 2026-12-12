import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getCodeHighlighters,
  registerCodeHighlighter,
  resolveCodeHighlighter,
  unregisterCodeHighlighter,
  type CodeHighlighter,
} from './tokens.js';

function highlighter(id: string, languages: readonly string[], priority = 0): CodeHighlighter {
  return {
    id,
    languages,
    priority,
    tokenize: (code) =>
      code.split('\n').map((line) => (line ? [{ type: 'plain', value: line }] : [])),
  };
}

afterEach(() => {
  for (const entry of getCodeHighlighters()) unregisterCodeHighlighter(entry.id);
  vi.restoreAllMocks();
});

describe('code highlighter registry', () => {
  it('resolves a registered language', () => {
    const js = highlighter('js', ['javascript']);
    registerCodeHighlighter(js);

    expect(resolveCodeHighlighter('javascript')).toBe(js);
    expect(resolveCodeHighlighter('typescript')).toBeUndefined();
  });

  it('resolves the wildcard fallback', () => {
    const fallback = highlighter('fallback', ['*'], -10);
    registerCodeHighlighter(fallback);

    expect(resolveCodeHighlighter('anything')).toBe(fallback);
  });

  it('tries instance highlighters before the global registry', () => {
    const global = highlighter('global', ['typescript']);
    const instance = highlighter('instance', ['typescript']);
    registerCodeHighlighter(global);

    expect(resolveCodeHighlighter('typescript', [instance])).toBe(instance);
  });

  it('sorts by priority and then by most recent registration', () => {
    const low = highlighter('low', ['typescript'], 0);
    const highA = highlighter('high-a', ['typescript'], 10);
    const highB = highlighter('high-b', ['typescript'], 10);
    registerCodeHighlighter(low);
    registerCodeHighlighter(highA);
    registerCodeHighlighter(highB);

    expect(getCodeHighlighters().map((entry) => entry.id)).toEqual(['high-b', 'high-a', 'low']);
    expect(resolveCodeHighlighter('typescript')).toBe(highB);
  });

  it('replaces an existing id and disposes only the exact registration', () => {
    const first = highlighter('same', ['javascript']);
    const second = highlighter('same', ['typescript']);
    const disposeFirst = registerCodeHighlighter(first);
    registerCodeHighlighter(second);

    expect(resolveCodeHighlighter('typescript')).toBe(second);

    disposeFirst();
    expect(resolveCodeHighlighter('typescript')).toBe(second);
  });

  it('unregisters by id', () => {
    registerCodeHighlighter(highlighter('remove-me', ['json']));
    expect(unregisterCodeHighlighter('remove-me')).toBe(true);
    expect(unregisterCodeHighlighter('remove-me')).toBe(false);
    expect(resolveCodeHighlighter('json')).toBeUndefined();
  });
});
