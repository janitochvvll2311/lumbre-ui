import { describe, expect, it } from 'vitest';
import {
  formatColor,
  hslToRgb,
  hsvToRgb,
  normalizeColor,
  parseColor,
  rgbToHsl,
  rgbToHsv,
  toHex,
} from './color-utils.js';

describe('color utils', () => {
  it('parses hex colors with short, long and alpha forms', () => {
    expect(parseColor('#abc')).toEqual({ r: 170, g: 187, b: 204, a: 1 });
    expect(parseColor('#11223344')).toEqual({ r: 17, g: 34, b: 51, a: 68 / 255 });
    expect(parseColor('#112233')).toEqual({ r: 17, g: 34, b: 51, a: 1 });
  });

  it('parses rgb and hsl syntax', () => {
    expect(parseColor('rgb(255, 128, 0)')).toEqual({ r: 255, g: 128, b: 0, a: 1 });
    expect(parseColor('rgba(10, 20, 30, 0.5)')).toEqual({ r: 10, g: 20, b: 30, a: 0.5 });
    expect(parseColor('rgb(255 0 0 / 50%)')).toEqual({ r: 255, g: 0, b: 0, a: 0.5 });
    const hsl = parseColor('hsl(120, 100%, 50%)');
    expect(hsl?.r).toBe(0);
    expect(hsl?.g).toBe(255);
    expect(hsl?.b).toBe(0);
    expect(parseColor('hsla(120, 100%, 50%, 0.25)')?.a).toBe(0.25);
  });

  it('normalizes to canonical hex', () => {
    expect(normalizeColor('rgb(255 0 0)')).toBe('#ff0000');
    expect(normalizeColor('red')).toBe('');
    expect(normalizeColor('#ABC')).toBe('#aabbcc');
    expect(normalizeColor('#abc', true)).toBe('#aabbccff');
  });

  it('converts between rgb, hsv and hsl', () => {
    const rgb = { r: 255, g: 128, b: 0, a: 1 };
    const hsv = rgbToHsv(rgb);
    expect(hsv.h).toBeCloseTo(30.1, 1);
    expect(hsvToRgb(hsv)).toEqual(rgb);

    const hsl = rgbToHsl(rgb);
    expect(hsl.h).toBeCloseTo(30.1, 1);
    expect(hslToRgb(hsl)).toEqual(rgb);
  });

  it('formats rgb and hsl text', () => {
    const rgb = { r: 255, g: 128, b: 0, a: 1 };
    expect(toHex(rgb)).toBe('#ff8000');
    expect(formatColor(rgb, 'rgb')).toBe('rgb(255, 128, 0)');
    expect(formatColor(rgb, 'hsl')).toBe('hsl(30, 100%, 50%)');
    expect(formatColor({ ...rgb, a: 0.5 }, 'rgb')).toContain('0.5');
  });
});
