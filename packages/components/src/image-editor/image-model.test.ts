import { describe, expect, it } from 'vitest';
import {
  CROP_PRESETS,
  cropPresetKey,
  createImageDocument,
  isSafeImageSource,
  normalizeAdjustments,
  normalizeCrop,
  normalizeImageDocument,
  normalizeRotation,
} from './image-model.js';

describe('image model', () => {
  it('creates normalized defaults', () => {
    const document = createImageDocument('photo.png', 'Photo');
    expect(document).toMatchObject({
      src: 'photo.png',
      alt: 'Photo',
      rotation: 0,
      flipX: false,
      flipY: false,
      zoom: 1,
      crop: CROP_PRESETS.full,
      adjustments: { brightness: 100, contrast: 100, saturation: 100 },
    });
  });

  it('clamps crops, adjustments and rotations', () => {
    expect(normalizeCrop({ x: 0.9, y: -1, width: 0.5, height: 2 })).toEqual({
      x: 0.5,
      y: 0,
      width: 0.5,
      height: 1,
    });
    expect(normalizeAdjustments({ brightness: -10, contrast: 900, saturation: NaN })).toEqual({
      brightness: 0,
      contrast: 200,
      saturation: 100,
    });
    expect(normalizeRotation(-90)).toBe(270);
    expect(normalizeRotation(370)).toBe(10);
    expect(normalizeRotation(Number.NaN)).toBe(0);
  });

  it('normalizes documents and rejects unsafe image sources', () => {
    const document = normalizeImageDocument({
      src: 'photo.png',
      rotation: 450,
      zoom: 9,
      crop: { x: 0.5, y: 0.5, width: 0.8, height: 0.8 },
    });
    expect(document.rotation).toBe(90);
    expect(document.zoom).toBe(3);
    expect(document.crop?.x).toBeCloseTo(0.2);
    expect(document.crop?.y).toBeCloseTo(0.2);
    expect(document.crop?.width).toBe(0.8);
    expect(document.crop?.height).toBe(0.8);

    expect(isSafeImageSource('https://example.com/a.png')).toBe(true);
    expect(isSafeImageSource('data:image/png;base64,abc')).toBe(true);
    expect(isSafeImageSource('/media/demo.svg')).toBe(true);
    expect(isSafeImageSource('javascript:alert(1)')).toBe(false);
    expect(isSafeImageSource('data:text/html,<script>')).toBe(false);
    expect(isSafeImageSource('')).toBe(false);
    expect(isSafeImageSource('java\nscript:alert(1)')).toBe(false);
    expect(isSafeImageSource('data:text/html,<script>')).toBe(false);
  });

  it('keeps crop presets distinct and round-trips their keys', () => {
    const rectangles = Object.values(CROP_PRESETS).map(
      (crop) => `${crop.x},${crop.y},${crop.width},${crop.height}`,
    );
    expect(new Set(rectangles).size).toBe(rectangles.length);
    for (const [key, crop] of Object.entries(CROP_PRESETS)) {
      expect(cropPresetKey(crop)).toBe(key);
      expect(cropPresetKey(normalizeCrop(crop))).toBe(key);
    }
    expect(cropPresetKey({ x: 0.1, y: 0.1, width: 0.5, height: 0.5 })).toBe('custom');
  });
});
