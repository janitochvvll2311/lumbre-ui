import { describe, expect, it } from 'vitest';
import { normalizeStickyPoints, resolveStickyPoint } from './sticky-points.js';

describe('normalizeStickyPoints', () => {
  it('accepts numbers and points, applying the default threshold', () => {
    expect(normalizeStickyPoints([0, { value: 50, threshold: 5 }, 100], 2)).toEqual([
      { value: 0, threshold: 2 },
      { value: 50, threshold: 5 },
      { value: 100, threshold: 2 },
    ]);
  });

  it('drops invalid values and clamps negative thresholds', () => {
    expect(
      normalizeStickyPoints([
        Number.NaN,
        { value: 10, threshold: -3 },
        { value: Number.POSITIVE_INFINITY, threshold: 4 },
      ]),
    ).toEqual([{ value: 10, threshold: 0 }]);
  });
});

describe('resolveStickyPoint', () => {
  const points = [
    { value: 0, threshold: 2 },
    { value: 25, threshold: 4 },
    { value: 50, threshold: 6 },
    { value: 100, threshold: 3 },
  ];

  it('snaps to a point inside its threshold', () => {
    expect(resolveStickyPoint(24, { points })).toEqual({
      value: 25,
      point: { value: 25, threshold: 4 },
      snapped: true,
    });
    expect(resolveStickyPoint(45, { points })).toMatchObject({ value: 50, snapped: true });
  });

  it('keeps the value when no point captures', () => {
    expect(resolveStickyPoint(35, { points })).toEqual({
      value: 35,
      point: null,
      snapped: false,
    });
  });

  it('uses the closest point and breaks ties with the lower value', () => {
    expect(resolveStickyPoint(22, { points })).toMatchObject({ value: 25, snapped: true });
    expect(
      resolveStickyPoint(5, {
        points: [
          { value: 0, threshold: 5 },
          { value: 10, threshold: 5 },
        ],
      }),
    ).toMatchObject({ value: 0 });
  });

  it('supports a default threshold and exact points', () => {
    expect(resolveStickyPoint(49, { points: [50], threshold: 2 })).toMatchObject({
      value: 50,
      snapped: true,
    });
    expect(resolveStickyPoint(49, { points: [50] })).toMatchObject({
      value: 49,
      snapped: false,
    });
  });

  it('clamps, ignores out-of-range points and quantizes with step', () => {
    const result = resolveStickyPoint(130, {
      points: [0, 50, 150],
      min: 0,
      max: 100,
      step: 10,
    });
    expect(result).toEqual({ value: 100, point: null, snapped: false });
    expect(resolveStickyPoint(37, { points: [], min: 0, max: 100, step: 10 }).value).toBe(40);
    expect(resolveStickyPoint(-3, { points: [], min: 0, step: 10 }).value).toBe(0);
  });

  it('keeps arbitrary precision when no step is given', () => {
    expect(resolveStickyPoint(3.71828, { points: [] }).value).toBe(3.71828);
    expect(resolveStickyPoint(3.7, { points: [{ value: 3.75, threshold: 0.1 }] }).value).toBe(3.75);
  });

  it('works with arbitrary panel positions', () => {
    const result = resolveStickyPoint(236, {
      points: [
        { value: 240, threshold: 8 },
        { value: 360, threshold: 12 },
      ],
      min: 0,
      max: 600,
    });
    expect(result).toMatchObject({ value: 240, snapped: true });
  });
});
