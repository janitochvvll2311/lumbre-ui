import { describe, expect, it } from 'vitest';
import type { CodeHighlighter } from './tokens.js';
import { createRoutedHighlighter } from './regions.js';

const plain: CodeHighlighter = {
  id: 'plain',
  languages: ['plain'],
  tokenize: (code) =>
    code.split('\n').map((line) => (line ? [{ type: 'plain' as const, value: line }] : [])),
};

const keyword: CodeHighlighter = {
  id: 'keyword',
  languages: ['keyword'],
  tokenize: (code) =>
    code.split('\n').map((line) => (line ? [{ type: 'keyword' as const, value: line }] : [])),
};

function text(lines: ReturnType<CodeHighlighter['tokenize']>): string {
  return lines.map((line) => line.map((token) => token.value).join('')).join('\n');
}

describe('createRoutedHighlighter', () => {
  it('delegates a region and keeps the surrounding text', () => {
    const routed = createRoutedHighlighter({
      id: 'demo',
      languages: ['demo'],
      fallback: plain,
      route: () => [{ language: 'keyword', start: 6, end: 11 }],
      resolve: (language) => (language === 'keyword' ? keyword : undefined),
    });

    const lines = routed.tokenize('hello WORLD', 'demo');
    expect(text(lines)).toBe('hello WORLD');
    expect(lines.flat()).toEqual([
      { type: 'plain', value: 'hello ' },
      { type: 'keyword', value: 'WORLD' },
    ]);
  });

  it('keeps line boundaries for multiline regions', () => {
    const routed = createRoutedHighlighter({
      id: 'demo',
      languages: ['demo'],
      fallback: plain,
      route: () => [{ language: 'keyword', start: 2, end: 4 }],
      resolve: () => keyword,
    });

    const lines = routed.tokenize('a\nBB\nc', 'demo');
    expect(text(lines)).toBe('a\nBB\nc');
    expect(lines).toHaveLength(3);
    expect(lines[1]).toEqual([{ type: 'keyword', value: 'BB' }]);
  });

  it('ignores invalid and overlapping regions', () => {
    const routed = createRoutedHighlighter({
      id: 'demo',
      languages: ['demo'],
      fallback: plain,
      route: () => [
        { language: 'keyword', start: 0, end: 2 },
        { language: 'keyword', start: 1, end: 3 },
        { language: 'keyword', start: 99, end: 120 },
        { language: '', start: 4, end: 5 },
      ],
      resolve: () => keyword,
    });

    const lines = routed.tokenize('hello', 'demo');
    expect(text(lines)).toBe('hello');
    expect(lines.flat()).toEqual([
      { type: 'keyword', value: 'he' },
      { type: 'plain', value: 'llo' },
    ]);
  });

  it('falls back when the embedded language is unknown', () => {
    const routed = createRoutedHighlighter({
      id: 'demo',
      languages: ['demo'],
      fallback: plain,
      route: () => [{ language: 'missing', start: 0, end: 5 }],
      resolve: () => undefined,
    });

    expect(routed.tokenize('hello', 'demo')).toEqual([[{ type: 'plain', value: 'hello' }]]);
  });
});
