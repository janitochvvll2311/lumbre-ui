import { describe, expect, it } from 'vitest';
import { indentationForNewLine } from './indent.js';

describe('indentationForNewLine', () => {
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
