import { describe, expect, it } from 'vitest';
import { parseDuration } from './disclosure.js';

describe('parseDuration', () => {
  it('parses milliseconds and seconds', () => {
    expect(parseDuration('120ms', 0)).toBe(120);
    expect(parseDuration('0.2s', 0)).toBeCloseTo(200);
    expect(parseDuration('0', 120)).toBe(0);
  });

  it('falls back for empty or invalid values', () => {
    expect(parseDuration('', 120)).toBe(120);
    expect(parseDuration('fast', 200)).toBe(200);
  });
});
