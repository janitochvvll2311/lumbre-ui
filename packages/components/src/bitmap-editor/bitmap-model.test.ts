import { describe, expect, it } from 'vitest';
import { applyBitmapEffect } from './bitmap-model.js';

const PIXELS = new Uint8ClampedArray([
  100, 150, 200, 255, 10, 20, 30, 255, 200, 100, 50, 128, 0, 0, 0, 255,
]);

describe('bitmap model', () => {
  it('inverts without mutating the source', () => {
    const output = applyBitmapEffect(PIXELS, 2, 2, 'invert');
    expect([...output.slice(0, 4)]).toEqual([155, 105, 55, 255]);
    expect(PIXELS[0]).toBe(100);
  });

  it('converts to grayscale and sepia', () => {
    const gray = applyBitmapEffect(PIXELS, 2, 2, 'grayscale');
    expect(gray[0]).toBe(gray[1]);
    expect(gray[1]).toBe(gray[2]);
    const sepia = applyBitmapEffect(PIXELS, 2, 2, 'sepia');
    expect(sepia[0]).toBeGreaterThan(sepia[2] ?? 0);
    expect(sepia[3]).toBe(255);
  });

  it('blurs neighbors and preserves alpha', () => {
    const blurred = applyBitmapEffect(PIXELS, 2, 2, 'blur');
    expect(blurred[0]).toBeLessThan(100);
    expect(blurred[0]).toBeGreaterThan(0);
    expect(blurred[3]).toBeGreaterThan(128);
    expect(blurred[3]).toBeLessThanOrEqual(255);
  });

  it('returns a copy for empty or malformed buffers', () => {
    const short = applyBitmapEffect(new Uint8ClampedArray([1, 2, 3, 4]), 2, 2, 'grayscale');
    expect([...short]).toEqual([1, 2, 3, 4]);
    expect(short).not.toBe(PIXELS);
  });
});
