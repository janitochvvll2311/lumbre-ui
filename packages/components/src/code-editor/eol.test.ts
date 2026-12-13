import { describe, expect, it } from 'vitest';
import {
  convertCodeEditorEol,
  detectCodeEditorEol,
  isCodeEditorEol,
  mapCodeEditorEolOffset,
} from './eol.js';

describe('code editor line endings', () => {
  it('validates line-ending ids', () => {
    expect(isCodeEditorEol('lf')).toBe(true);
    expect(isCodeEditorEol('crlf')).toBe(true);
    expect(isCodeEditorEol('cr')).toBe(true);
    expect(isCodeEditorEol('windows')).toBe(false);
    expect(isCodeEditorEol('')).toBe(false);
  });

  it('detects the dominant line ending', () => {
    expect(detectCodeEditorEol('a\nb\nc')).toBe('lf');
    expect(detectCodeEditorEol('a\r\nb\r\nc')).toBe('crlf');
    expect(detectCodeEditorEol('a\rb\rc')).toBe('cr');
    expect(detectCodeEditorEol('a\r\nb\nc')).toBe('lf');
    expect(detectCodeEditorEol('a\rb\nc')).toBe('lf');
    expect(detectCodeEditorEol('no breaks')).toBe('lf');
    expect(detectCodeEditorEol('')).toBe('lf');
  });

  it('converts every line ending to the requested style', () => {
    expect(convertCodeEditorEol('a\r\nb\rc\nd', 'lf')).toBe('a\nb\nc\nd');
    expect(convertCodeEditorEol('a\nb\nc', 'crlf')).toBe('a\r\nb\r\nc');
    expect(convertCodeEditorEol('a\r\nb\nc', 'cr')).toBe('a\rb\rc');
  });

  it('keeps values without line breaks intact', () => {
    expect(convertCodeEditorEol('single line', 'crlf')).toBe('single line');
    expect(convertCodeEditorEol('', 'cr')).toBe('');
  });

  it('maps offsets to the converted value', () => {
    expect(mapCodeEditorEolOffset('one\ntwo\nthree', 7, 'crlf')).toBe(8);
    expect(mapCodeEditorEolOffset('one\r\ntwo', 8, 'lf')).toBe(7);
    expect(mapCodeEditorEolOffset('one\r\ntwo\r\n', 10, 'cr')).toBe(8);
    expect(mapCodeEditorEolOffset('one\ntwo', 3, 'crlf')).toBe(3);
    expect(mapCodeEditorEolOffset('one\ntwo', 3, 'cr')).toBe(3);
    expect(mapCodeEditorEolOffset('abc', 99, 'crlf')).toBe(3);
  });
});
