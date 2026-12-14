import { afterEach, describe, expect, it } from 'vitest';
import {
  axisTicks,
  bandScaleFactory,
  getChartScaleFactory,
  linearScaleFactory,
  niceDomain,
  registerChartScale,
  unregisterChartScale,
} from './chart-scale.js';

afterEach(() => {
  unregisterChartScale('log');
});

describe('niceDomain', () => {
  it('rounds outwards to friendly bounds', () => {
    expect(niceDomain(0, 97)).toEqual([0, 100]);
    expect(niceDomain(3, 47)).toEqual([0, 50]);
    expect(niceDomain(-12, 8)).toEqual([-15, 10]);
  });

  it('pads a flat domain instead of collapsing', () => {
    expect(niceDomain(5, 5)).toEqual([4.5, 5.5]);
    expect(niceDomain(0, 0)).toEqual([-1, 1]);
  });

  it('falls back for non-finite input', () => {
    expect(niceDomain(Number.NaN, 4)).toEqual([0, 1]);
    expect(niceDomain(1, Number.POSITIVE_INFINITY)).toEqual([0, 1]);
  });
});

describe('axisTicks', () => {
  it('returns ticks inside the domain without duplicates', () => {
    const ticks = axisTicks(0, 100);
    expect(ticks).toEqual([0, 20, 40, 60, 80, 100]);
    expect(new Set(ticks).size).toBe(ticks.length);
  });

  it('normalizes negative zero', () => {
    expect(axisTicks(-1, 1)).toContain(0);
    expect(Object.is(axisTicks(-1, 1)[1], -0)).toBe(false);
  });

  it('keeps the requested tick count close', () => {
    for (const count of [3, 5, 8]) {
      const ticks = axisTicks(0, 1, count);
      expect(ticks.length).toBeGreaterThanOrEqual(count - 2);
      expect(ticks.length).toBeLessThanOrEqual(count + 3);
    }
  });
});

describe('linearScaleFactory', () => {
  const scale = linearScaleFactory({ domain: [0, 100], range: [0, 200] });

  it('maps the domain onto the range', () => {
    expect(scale.map(0)).toBe(0);
    expect(scale.map(50)).toBe(100);
    expect(scale.map(100)).toBe(200);
  });

  it('handles an inverted range for y axes', () => {
    const inverted = linearScaleFactory({ domain: [0, 100], range: [200, 0] });
    expect(inverted.map(0)).toBe(200);
    expect(inverted.map(100)).toBe(0);
  });

  it('does not divide by zero on a flat domain', () => {
    const flat = linearScaleFactory({ domain: [5, 5], range: [0, 100] });
    expect(Number.isFinite(flat.map(5))).toBe(true);
  });
});

describe('bandScaleFactory', () => {
  const scale = bandScaleFactory({ count: 4, range: [0, 400], padding: 0.2 });

  it('centers a band inside each step', () => {
    expect(scale.step).toBe(100);
    expect(scale.bandwidth).toBe(80);
    expect(scale.map(0)).toBe(10);
    expect(scale.map(1)).toBe(110);
  });

  it('keeps bands inside the range', () => {
    const start = scale.map(3);
    expect(start + (scale.bandwidth ?? 0)).toBeLessThanOrEqual(400);
  });

  it('returns one tick per band', () => {
    expect(scale.ticks()).toEqual([0, 1, 2, 3]);
  });

  it('handles zero bands without invalid numbers', () => {
    const empty = bandScaleFactory({ count: 0, range: [0, 100] });
    expect(empty.step).toBe(100);
    expect(Number.isFinite(empty.map(0))).toBe(true);
  });
});

describe('chart scale registry', () => {
  it('registers and resolves a custom scale', () => {
    const disposer = registerChartScale('log', (request) => linearScaleFactory(request));
    expect(getChartScaleFactory('log')).toBeDefined();
    disposer();
    expect(getChartScaleFactory('log')).toBeUndefined();
  });

  it('replaces a scale with the same kind and keeps the newest disposer authoritative', () => {
    const first = registerChartScale('log', (request) => linearScaleFactory(request));
    const second = registerChartScale('log', (request) => linearScaleFactory(request));
    first();
    expect(getChartScaleFactory('log')).toBeDefined();
    second();
    expect(getChartScaleFactory('log')).toBeUndefined();
  });

  it('ships linear and band by default', () => {
    expect(getChartScaleFactory('linear')).toBe(linearScaleFactory);
    expect(getChartScaleFactory('band')).toBe(bandScaleFactory);
  });
});
