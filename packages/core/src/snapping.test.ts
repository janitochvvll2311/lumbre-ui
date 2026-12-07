import { describe, expect, it } from 'vitest';
import { SnappingController, resolveSnap } from './snapping.js';

describe('resolveSnap', () => {
  it('snaps to the nearest point inside its radius', () => {
    const result = resolveSnap(
      { x: 236, y: 118 },
      {
        points: [
          { x: 240, y: 120, threshold: 8, id: 'top-left' },
          { x: 360, y: 240, threshold: 12 },
        ],
      },
    );

    expect(result).toMatchObject({
      x: 240,
      y: 120,
      point: { id: 'top-left' },
      snapped: true,
      snappedX: true,
      snappedY: true,
    });
  });

  it('uses per-point thresholds and the default threshold', () => {
    expect(
      resolveSnap(
        { x: 101, y: 100 },
        {
          points: [
            { x: 100, y: 100, threshold: 2 },
            { x: 120, y: 100 },
          ],
          threshold: 5,
        },
      ),
    ).toMatchObject({ x: 100, y: 100, point: { x: 100 } });

    expect(
      resolveSnap({ x: 118, y: 100 }, { points: [{ x: 120, y: 100 }], threshold: 5 }),
    ).toMatchObject({ x: 120, y: 100 });
  });

  it('snaps axes independently', () => {
    const result = resolveSnap(
      { x: 98, y: 205 },
      {
        x: [{ value: 100, threshold: 4, id: 'left' }],
        y: [{ value: 200, threshold: 8, id: 'top' }],
      },
    );

    expect(result).toMatchObject({
      x: 100,
      y: 200,
      point: null,
      xGuide: { value: 100, id: 'left' },
      yGuide: { value: 200, id: 'top' },
      snapped: true,
      snappedX: true,
      snappedY: true,
    });
  });

  it('can snap only one axis', () => {
    const result = resolveSnap({ x: 98, y: 205 }, { x: [{ value: 100, threshold: 4 }] });
    expect(result).toMatchObject({ x: 100, y: 205, snappedX: true, snappedY: false });
  });

  it('lets a point take precedence over axes', () => {
    const result = resolveSnap(
      { x: 102, y: 103 },
      {
        points: [{ x: 100, y: 100, threshold: 6, id: 'corner' }],
        x: [{ value: 140, threshold: 40 }],
        y: [{ value: 160, threshold: 60 }],
      },
    );

    expect(result).toMatchObject({
      x: 100,
      y: 100,
      point: { id: 'corner' },
      xGuide: null,
      yGuide: null,
    });
  });

  it('honours the mode', () => {
    const candidate = { x: 98, y: 205 };
    const options = {
      points: [{ x: 100, y: 205, threshold: 4 }],
      x: [{ value: 100, threshold: 4 }],
      y: [{ value: 200, threshold: 8 }],
    } as const;

    expect(resolveSnap(candidate, { ...options, mode: 'points' })).toMatchObject({
      x: 100,
      y: 205,
      point: { x: 100 },
      xGuide: null,
    });
    expect(resolveSnap(candidate, { ...options, mode: 'axes' })).toMatchObject({
      x: 100,
      y: 200,
      point: null,
      xGuide: { value: 100 },
    });
  });

  it('keeps the candidate when nothing captures', () => {
    expect(
      resolveSnap(
        { x: 10, y: 20 },
        { points: [{ x: 100, y: 100, threshold: 2 }], x: [{ value: 50 }], y: [] },
      ),
    ).toEqual({
      x: 10,
      y: 20,
      point: null,
      xGuide: null,
      yGuide: null,
      snapped: false,
      snappedX: false,
      snappedY: false,
    });
  });

  it('works with arbitrary panel coordinates', () => {
    expect(
      resolveSnap(
        { x: 341, y: 128 },
        {
          points: [{ x: 340, y: 130, threshold: 10 }],
          x: [600, 120, 240, 360],
          y: [80, 200, 320],
          threshold: 3,
        },
      ),
    ).toMatchObject({ x: 340, y: 130, snapped: true });
  });
});

describe('SnappingController', () => {
  it('uses and replaces its options', () => {
    const snapping = new SnappingController({
      x: [{ value: 100, threshold: 4 }],
      mode: 'axes',
    });

    expect(snapping.snap({ x: 97, y: 50 })).toMatchObject({ x: 100, y: 50 });
    expect(snapping.options.mode).toBe('axes');

    snapping.setOptions({ points: [{ x: 10, y: 10, threshold: 2 }] });
    expect(snapping.snap({ x: 11, y: 11 })).toMatchObject({ x: 10, y: 10 });
  });
});
