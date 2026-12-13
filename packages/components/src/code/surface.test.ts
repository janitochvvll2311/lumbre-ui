import { describe, expect, it } from 'vitest';
import {
  displayCode,
  displayOffset,
  normalizeCode,
  plainCodeLines,
  splitCodeLines,
  tokenizeCode,
} from './surface.js';
import type { CodeHighlighter } from './tokens.js';

function highlighter(tokenize: CodeHighlighter['tokenize']): CodeHighlighter {
  return { id: 'test', languages: ['test'], tokenize };
}

describe('code source normalization', () => {
  it('normalizes line endings', () => {
    expect(normalizeCode('a\r\nb\rc')).toBe('a\nb\nc');
  });

  it('drops one trailing newline for display', () => {
    expect(displayCode('a\n')).toBe('a');
    expect(displayCode('a\n\n')).toBe('a\n');
    expect(displayCode('')).toBe('');
  });

  it('splits logical lines', () => {
    expect(splitCodeLines('a\nb\n')).toEqual(['a', 'b']);
    expect(splitCodeLines('')).toEqual(['']);
    expect(splitCodeLines('a\n\n')).toEqual(['a', '']);
  });

  it('maps raw offsets to the displayed source', () => {
    expect(displayOffset('a\r\nb', 0)).toBe(0);
    expect(displayOffset('a\r\nb', 1)).toBe(1);
    expect(displayOffset('a\r\nb', 2)).toBe(1);
    expect(displayOffset('a\r\nb', 3)).toBe(2);
    expect(displayOffset('a\rb', 2)).toBe(2);
    expect(displayOffset('a\n', 2)).toBe(1);
    expect(displayOffset('a', 99)).toBe(1);
  });

  it('renders plain token lines without a highlighter', () => {
    expect(plainCodeLines('a\nb')).toEqual([
      [{ type: 'plain', value: 'a' }],
      [{ type: 'plain', value: 'b' }],
    ]);
    expect(plainCodeLines('a\n\n')).toEqual([[{ type: 'plain', value: 'a' }], []]);
  });
});

describe('tokenizeCode', () => {
  it('uses the highlighter output when it round-trips', () => {
    const lines = tokenizeCode(
      'const value = 1;',
      highlighter(() => [
        [
          { type: 'keyword', value: 'const' },
          { type: 'plain', value: ' value = ' },
          { type: 'number', value: '1' },
          { type: 'plain', value: ';' },
        ],
      ]),
      'typescript',
    );

    expect(lines).toEqual([
      [
        { type: 'keyword', value: 'const' },
        { type: 'plain', value: ' value = ' },
        { type: 'number', value: '1' },
        { type: 'plain', value: ';' },
      ],
    ]);
  });

  it('merges adjacent tokens of the same type', () => {
    const lines = tokenizeCode(
      'abc',
      highlighter(() => [
        [
          { type: 'keyword', value: 'a' },
          { type: 'keyword', value: 'b' },
          { type: 'plain', value: 'c' },
        ],
      ]),
    );

    expect(lines).toEqual([
      [
        { type: 'keyword', value: 'ab' },
        { type: 'plain', value: 'c' },
      ],
    ]);
  });

  it('falls back to plain text when the highlighter changes the source', () => {
    const lines = tokenizeCode(
      'const value = 1;',
      highlighter(() => [[{ type: 'keyword', value: 'wrong' }]]),
    );

    expect(lines).toEqual([[{ type: 'plain', value: 'const value = 1;' }]]);
  });

  it('falls back to plain text when the line count changes', () => {
    const lines = tokenizeCode(
      'a\nb',
      highlighter(() => [[{ type: 'plain', value: 'a' }]]),
    );

    expect(lines).toEqual([[{ type: 'plain', value: 'a' }], [{ type: 'plain', value: 'b' }]]);
  });

  it('falls back to plain text when the highlighter throws', () => {
    const lines = tokenizeCode(
      'a',
      highlighter(() => {
        throw new Error('boom');
      }),
    );

    expect(lines).toEqual([[{ type: 'plain', value: 'a' }]]);
  });
});
