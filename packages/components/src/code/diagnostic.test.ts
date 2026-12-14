import { describe, expect, it } from 'vitest';
import type { CodeLine } from '../code/tokens.js';
import { decorateCodeLines, normalizeCodeDiagnostics, type CodeDiagnostic } from './diagnostic.js';

function plainLines(...lines: string[]): CodeLine[] {
  return lines.map((line) => (line ? [{ type: 'plain', value: line }] : []));
}

function text(lines: readonly CodeLine[]): string {
  return lines.map((line) => line.map((token) => token.value).join('')).join('\n');
}

describe('normalizeCodeDiagnostics', () => {
  it('clamps ranges, defaults severity and sorts by position', () => {
    const diagnostics = normalizeCodeDiagnostics(
      [
        { message: 'second', start: 8, end: 20 },
        { message: 'first', severity: 'warning', start: -4, end: 2 },
        { message: 'kept', severity: 'info', start: 3, end: 4 },
      ],
      'abcdefghij',
    );

    expect(diagnostics).toEqual([
      { message: 'first', severity: 'warning', start: 0, end: 2 },
      { message: 'kept', severity: 'info', start: 3, end: 4 },
      { message: 'second', severity: 'error', start: 8, end: 10 },
    ]);
  });

  it('drops malformed, empty and duplicate diagnostics', () => {
    const diagnostics = normalizeCodeDiagnostics(
      [
        { message: '', start: 0, end: 1 },
        { message: 'empty', start: 2, end: 2 },
        { message: 'dup', start: 1, end: 2 },
        { message: 'dup', start: 1, end: 2 },
        { message: 'invalid severity', severity: 'fatal' as never, start: 0, end: 1 },
      ],
      'abc',
    );

    expect(diagnostics).toEqual([
      { message: 'invalid severity', severity: 'error', start: 0, end: 1 },
      { message: 'dup', severity: 'error', start: 1, end: 2 },
    ]);
  });

  it('drops non-finite ranges before rendering', () => {
    const diagnostics = normalizeCodeDiagnostics(
      [
        { message: 'nan', start: Number.NaN, end: 2 },
        { message: 'infinite', start: 0, end: Number.POSITIVE_INFINITY },
        { message: 'string', start: '1' as never, end: 2 },
        { message: 'valid', start: 1, end: 2 },
      ],
      'abc',
    );

    expect(diagnostics).toEqual([{ message: 'valid', severity: 'error', start: 1, end: 2 }]);
  });

  it('returns an empty list for missing provider output', () => {
    expect(normalizeCodeDiagnostics(undefined, 'abc')).toEqual([]);
    expect(normalizeCodeDiagnostics([], 'abc')).toEqual([]);
  });
});

describe('decorateCodeLines', () => {
  it('splits tokens around a diagnostic range', () => {
    const decorated = decorateCodeLines(plainLines('const answer = 42;'), [
      { message: 'bad', start: 6, end: 12 },
    ]);

    expect(text(decorated)).toBe('const answer = 42;');
    expect(decorated[0]!.map((token) => [token.value, token.severity ?? null])).toEqual([
      ['const ', null],
      ['answer', 'error'],
      [' = 42;', null],
    ]);
  });

  it('underlines each line of a range that spans lines', () => {
    const diagnostics: CodeDiagnostic[] = [{ message: 'span', start: 1, end: 6 }];
    const decorated = decorateCodeLines(plainLines('abc', 'def'), diagnostics);

    expect(text(decorated)).toBe('abc\ndef');
    expect(decorated[0]!.map((token) => [token.value, token.severity ?? null])).toEqual([
      ['a', null],
      ['bc', 'error'],
    ]);
    expect(decorated[1]!.map((token) => [token.value, token.severity ?? null])).toEqual([
      ['de', 'error'],
      ['f', null],
    ]);
  });

  it('keeps the highest severity when ranges overlap', () => {
    const decorated = decorateCodeLines(plainLines('abcdef'), [
      { message: 'warning', severity: 'warning', start: 1, end: 5 },
      { message: 'error', severity: 'error', start: 2, end: 4 },
    ]);

    const segments = decorated[0]!.map((token) => [token.value, token.severity ?? null]);
    expect(segments).toEqual([
      ['a', null],
      ['b', 'warning'],
      ['cd', 'error'],
      ['e', 'warning'],
      ['f', null],
    ]);
  });

  it('copies lines when there is nothing to decorate', () => {
    const lines = plainLines('abc');
    const decorated = decorateCodeLines(lines, []);

    expect(decorated).toEqual(lines);
    expect(decorated).not.toBe(lines);
    expect(decorated[0]).not.toBe(lines[0]);
  });
});
