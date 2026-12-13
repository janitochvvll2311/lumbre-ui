import { describe, expect, it, vi } from 'vitest';
import type { CodeCompletionContext, CodeCompletionItem } from './completion.js';
import {
  createDocumentSymbols,
  documentSymbolCompletions,
  withDocumentSymbols,
} from './document-symbols.js';

function context(
  value: string,
  language: string,
  prefix = '',
  position = value.length,
): CodeCompletionContext {
  return { value, position, prefix, language };
}

function labels(items: readonly CodeCompletionItem[]): string[] {
  return items.map((item) => item.label);
}

describe('documentSymbolCompletions', () => {
  it('extracts identifiers and skips strings and comments', () => {
    const value = [
      'const answer = 42;',
      'const second = answer;',
      'const text = "hidden";',
      '// hidden comment',
    ].join('\n');
    const items = documentSymbolCompletions(context(value, 'typescript'));

    expect(labels(items)).toContain('answer');
    expect(labels(items)).toContain('second');
    expect(labels(items)).not.toContain('hidden');
    expect(labels(items)).not.toContain('comment');
  });

  it('filters by the current prefix and skips the exact word being typed', () => {
    const value = 'const answer = 42;\nconst second = answer;\nfoo = foo;';
    const filtered = documentSymbolCompletions(context(value, 'typescript', 'an'));
    expect(labels(filtered)).toEqual(['answer']);

    const exact = documentSymbolCompletions(context(value, 'typescript', 'foo'));
    expect(labels(exact)).not.toContain('foo');
  });

  it('orders the closest occurrence first', () => {
    const value = 'alpha beta';
    const items = documentSymbolCompletions(context(value, 'typescript'));
    expect(labels(items).slice(0, 2)).toEqual(['beta', 'alpha']);
  });

  it('collects markup tags and attributes but not attribute values', () => {
    const value = '<lm-button variant="solid" size="sm">Save</lm-button>';
    const items = documentSymbolCompletions(context(value, 'html', 'lm'));

    expect(labels(items)).toEqual(['lm-button']);
    expect(items[0]?.kind).toBe('type');

    const all = documentSymbolCompletions(context(value, 'html'));
    expect(labels(all)).toEqual(expect.arrayContaining(['lm-button', 'variant', 'size']));
    expect(labels(all)).toHaveLength(3);
  });

  it('collects CSS properties, custom properties and selectors', () => {
    const value = ':root { --accent: #4666e0; color: var(--accent); }';
    const items = documentSymbolCompletions(context(value, 'css'));

    expect(labels(items)).toEqual(expect.arrayContaining(['root', '--accent', 'color', 'var']));
    expect(labels(items)).toHaveLength(4);
    expect(labels(items)).not.toContain('4666e0');
  });

  it('collects shell variables without relying on the dollar sign', () => {
    const value = 'echo $HOME; echo ${USER}; echo $1;';
    const items = documentSymbolCompletions(context(value, 'shell'));

    expect(labels(items)).toContain('HOME');
    expect(labels(items)).toContain('USER');
    expect(labels(items)).not.toContain('$');
  });

  it('collects configuration keys and skips quoted values', () => {
    const value = 'name: demo\nserver:\n  url: "https://example.com"';
    const items = documentSymbolCompletions(context(value, 'yaml'));

    expect(labels(items)).toContain('name');
    expect(labels(items)).toContain('server');
    expect(labels(items)).toContain('url');
    expect(labels(items)).not.toContain('https');
  });

  it('honors language overrides and unknown languages', () => {
    const value = '<lm-button>';
    expect(
      labels(documentSymbolCompletions(context(value, 'typescript'), { language: 'html' })),
    ).toEqual(['lm-button']);
    expect(documentSymbolCompletions(context(value, 'unknown'))).toEqual([]);
    expect(documentSymbolCompletions(context('const x = 1;', 'plaintext'))).toEqual([]);
  });

  it('caps the number of document symbols', () => {
    const value = 'one two three four five';
    expect(documentSymbolCompletions(context(value, 'typescript'), { limit: 2 })).toHaveLength(2);
  });

  it('creates a provider for the textarea engine', () => {
    const provider = createDocumentSymbols();
    const items = provider({
      value: 'alpha beta',
      position: 10,
      prefix: '',
      language: 'typescript',
    });
    expect(labels(items as CodeCompletionItem[])).toEqual(['beta', 'alpha']);
  });
});

describe('withDocumentSymbols', () => {
  it('puts document symbols first and drops duplicate labels', async () => {
    const provider = vi.fn(() => [
      { label: 'answer', kind: 'keyword' as const },
      { label: 'const', kind: 'keyword' as const },
    ]);
    const completions = withDocumentSymbols(provider);
    const items = (await completions(
      context('const answer = 42;\nconst second = answer;', 'typescript'),
    )) as CodeCompletionItem[];

    expect(labels(items).slice(0, 2)).toEqual(['answer', 'second']);
    expect(labels(items)).toContain('const');
    expect(labels(items).filter((label) => label === 'answer')).toHaveLength(1);
    expect(items.find((item) => item.label === 'const')?.kind).toBe('keyword');
  });

  it('degrades to document symbols when the provider fails', async () => {
    const completions = withDocumentSymbols(() => {
      throw new Error('offline');
    });
    const items = (await completions(context('alpha beta', 'typescript'))) as CodeCompletionItem[];

    expect(labels(items)).toEqual(['beta', 'alpha']);
  });

  it('supports asynchronous providers and the limit', async () => {
    const completions = withDocumentSymbols(async () => [{ label: 'fromProvider' }], { limit: 2 });
    const items = (await completions(
      context('one two three', 'typescript'),
    )) as CodeCompletionItem[];

    expect(items).toHaveLength(2);
    expect(labels(items)).toEqual(['three', 'two']);
  });

  it('works without a wrapped provider', async () => {
    const completions = withDocumentSymbols(undefined, { limit: 1 });
    const items = (await completions(context('alpha beta', 'typescript'))) as CodeCompletionItem[];
    expect(labels(items)).toEqual(['beta']);
  });
});
