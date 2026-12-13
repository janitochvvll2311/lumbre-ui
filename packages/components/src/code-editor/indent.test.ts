import { describe, expect, it } from 'vitest';
import { indentationForNewLine, normalizeIndentSize } from './indent.js';

describe('normalizeIndentSize', () => {
  it('clamps to the supported 1–8 integer range', () => {
    expect(normalizeIndentSize(4)).toBe(4);
    expect(normalizeIndentSize('3')).toBe(3);
    expect(normalizeIndentSize(0)).toBe(1);
    expect(normalizeIndentSize(99)).toBe(8);
    expect(normalizeIndentSize(2.6)).toBe(3);
  });

  it('falls back for invalid values', () => {
    expect(normalizeIndentSize(undefined)).toBe(2);
    expect(normalizeIndentSize('abc')).toBe(2);
    expect(normalizeIndentSize(Number.NaN)).toBe(2);
    expect(normalizeIndentSize(Number.POSITIVE_INFINITY, 4)).toBe(4);
  });
});

describe('indentationForNewLine', () => {
  it('normalizes the width when adding a level', () => {
    expect(indentationForNewLine('call(', 5, Number.NaN)).toBe('  ');
    expect(indentationForNewLine('call(', 5, 99)).toBe('        ');
  });
  it('copies the leading whitespace of the current line', () => {
    expect(indentationForNewLine('    const value = 1;', 20, 2)).toBe('    ');
    expect(indentationForNewLine('  plain', 7, 4)).toBe('  ');
  });

  it('adds one level after an opening bracket', () => {
    expect(indentationForNewLine('function test() {', 17, 2)).toBe('  ');
    expect(indentationForNewLine('  items: [', 10, 4)).toBe('      ');
    expect(indentationForNewLine('\tif (open) {', 12, 2)).toBe('\t  ');
    expect(indentationForNewLine('call(', 5, 3)).toBe('   ');
  });

  it('does not indent after a complete statement', () => {
    expect(indentationForNewLine('const value = 1;', 16, 2)).toBe('');
    expect(indentationForNewLine('  text', 6, 2)).toBe('  ');
  });

  it('uses the line before the caret when it is in the middle', () => {
    const value = 'if (open) {\n  body\n}';
    const position = value.indexOf('body') + 2;
    expect(indentationForNewLine(value, position, 2)).toBe('  ');
  });

  it('clamps positions outside the value', () => {
    expect(indentationForNewLine('  abc', 99, 2)).toBe('  ');
    expect(indentationForNewLine('abc', -1, 2)).toBe('');
  });
});
