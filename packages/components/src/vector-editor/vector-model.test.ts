import { describe, expect, it } from 'vitest';
import {
  findVectorObject,
  gridPath,
  hitTest,
  moveObject,
  replaceVectorObject,
  resizeObject,
  rotateObject,
  snapValue,
  type VectorDocument,
  type VectorObject,
} from './vector-model.js';

const BOX: VectorObject = {
  id: 'box',
  type: 'rect',
  x: 10,
  y: 20,
  width: 80,
  height: 40,
};

const DOC: VectorDocument = { width: 320, height: 200, objects: [BOX] };

describe('vector model', () => {
  it('snaps, moves, resizes and rotates immutably', () => {
    expect(snapValue(13, 8)).toBe(16);
    expect(snapValue(13, 0)).toBe(13);
    const moved = moveObject(BOX, 13, 7, 8);
    expect(moved).toMatchObject({ x: 24, y: 24 });
    expect(BOX.x).toBe(10);

    const resized = resizeObject(BOX, 83, 2, 8);
    expect(resized.width).toBe(80);
    expect(resized.height).toBe(1);
    expect(resizeObject(BOX, -10, 0).width).toBe(1);

    expect(rotateObject(BOX, -45, 15).rotation).toBe(315);
    expect(rotateObject(BOX, 370, 0).rotation).toBe(10);
  });

  it('hit-tests topmost objects, ellipses and rotated boxes', () => {
    const ellipse: VectorObject = {
      id: 'ellipse',
      type: 'ellipse',
      x: 40,
      y: 10,
      width: 40,
      height: 20,
    };
    const doc: VectorDocument = { width: 200, height: 100, objects: [BOX, ellipse] };
    expect(hitTest(doc, 60, 20)?.id).toBe('ellipse');
    expect(hitTest(doc, 41, 11)).toBeNull();
    expect(hitTest(doc, 15, 25)?.id).toBe('box');
    expect(hitTest(doc, 300, 100)).toBeNull();

    const rotated = rotateObject(BOX, 90);
    const rotatedDoc: VectorDocument = { width: 200, height: 200, objects: [rotated] };
    expect(hitTest(rotatedDoc, 50, 20)?.id).toBe('box');
  });

  it('replaces and finds objects and builds grid paths', () => {
    const next = replaceVectorObject(DOC, { ...BOX, x: 0 });
    expect(findVectorObject(next, 'box')?.x).toBe(0);
    expect(findVectorObject(next, 'missing')).toBeUndefined();
    expect(findVectorObject(next, null)).toBeUndefined();
    expect(gridPath(20, 20, 10)).toBe('M10 0V20 M0 10H20');
    expect(gridPath(20, 20, 0)).toBe('');
  });
});
