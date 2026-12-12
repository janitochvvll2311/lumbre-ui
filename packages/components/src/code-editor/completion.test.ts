import { describe, expect, it } from 'vitest';
import {
  completionPrefix,
  completionRange,
  filterCodeCompletions,
  normalizeCodeCompletions,
  type CodeCompletionItem,
} from './completion.js';

const items: CodeCompletionItem[] = [
  { label: 'const', detail: 'keyword' },
  { label: 'continue' },
  { label: 'array', insertText: 'Array' },
];

describe('completionPrefix', () => {
  it('reads word characters before the caret', () => {
    expect(completionPrefix('const answer', 12)).toEqual({ prefix: 'answer', start: 6 });
    expect(completionPrefix('const answer', 5)).toEqual({ prefix: 'const', start: 0 });
  });

  it('supports unicode letters, digits, underscores and dollars', () => {
    expect(completionPrefix('ñandú_2$', 8)).toEqual({ prefix: 'ñandú_2$', start: 0 });
    expect(completionPrefix('foo.bar', 7)).toEqual({ prefix: 'bar', start: 4 });
  });

  it('stops at punctuation and clamps the caret', () => {
    expect(completionPrefix('a + b', 5)).toEqual({ prefix: 'b', start: 4 });
    expect(completionPrefix('abc', 99)).toEqual({ prefix: 'abc', start: 0 });
    expect(completionPrefix('abc', -3)).toEqual({ prefix: '', start: 0 });
  });
});

describe('filterCodeCompletions', () => {
  it('matches label or insertText from the start, ignoring case', () => {
    expect(filterCodeCompletions(items, 'con').map((item) => item.label)).toEqual([
      'const',
      'continue',
    ]);
    expect(filterCodeCompletions(items, 'arr').map((item) => item.label)).toEqual(['array']);
    expect(filterCodeCompletions(items, 'CON').map((item) => item.label)).toEqual([
      'const',
      'continue',
    ]);
  });

  it('keeps every item for an empty prefix', () => {
    expect(filterCodeCompletions(items, '')).toEqual(items);
  });
});

describe('normalizeCodeCompletions', () => {
  it('drops malformed and duplicate entries', () => {
    const normalized = normalizeCodeCompletions([
      { label: '' },
      { label: 'valid' },
      { label: 'valid' },
      { label: 'valid', insertText: 'other' },
      null as unknown as CodeCompletionItem,
    ]);

    expect(normalized.map((item) => item.label)).toEqual(['valid', 'valid']);
  });

  it('caps the list', () => {
    const many = Array.from({ length: 80 }, (_, index) => ({ label: `item-${index}` }));
    expect(normalizeCodeCompletions(many)).toHaveLength(50);
  });
});

describe('completionRange', () => {
  it('clamps the provider range to the value', () => {
    expect(completionRange({ start: 2, end: 99 }, 'abcd', { start: 0, end: 0 })).toEqual({
      start: 2,
      end: 4,
    });
    expect(completionRange({ start: 9, end: 4 }, 'abcd', { start: 1, end: 1 })).toEqual({
      start: 4,
      end: 4,
    });
  });

  it('uses the fallback when no range is provided', () => {
    expect(completionRange(undefined, 'abc', { start: 1, end: 2 })).toEqual({ start: 1, end: 2 });
  });
});
