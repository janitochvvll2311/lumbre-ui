/** Pixel effect supported by the bitmap editor. */
export type BitmapEffect = 'grayscale' | 'sepia' | 'invert' | 'blur';

function clamp(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)));
}

function copyPixels(pixels: Uint8ClampedArray): Uint8ClampedArray {
  return new Uint8ClampedArray(pixels);
}

/**
 * Applies a pixel effect and returns a new RGBA buffer.
 *
 * The input buffer is never mutated. Incomplete buffers are returned as a
 * copy so malformed image data never throws.
 */
export function applyBitmapEffect(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  effect: BitmapEffect,
): Uint8ClampedArray {
  const output = copyPixels(pixels);
  if (width <= 0 || height <= 0 || pixels.length < width * height * 4) return output;
  if (effect === 'invert') {
    for (let index = 0; index < output.length; index += 4) {
      output[index] = 255 - (output[index] ?? 0);
      output[index + 1] = 255 - (output[index + 1] ?? 0);
      output[index + 2] = 255 - (output[index + 2] ?? 0);
    }
    return output;
  }
  if (effect === 'grayscale') {
    for (let index = 0; index < output.length; index += 4) {
      const r = output[index] ?? 0;
      const g = output[index + 1] ?? 0;
      const b = output[index + 2] ?? 0;
      const value = clamp(0.299 * r + 0.587 * g + 0.114 * b);
      output[index] = value;
      output[index + 1] = value;
      output[index + 2] = value;
    }
    return output;
  }
  if (effect === 'sepia') {
    for (let index = 0; index < output.length; index += 4) {
      const r = output[index] ?? 0;
      const g = output[index + 1] ?? 0;
      const b = output[index + 2] ?? 0;
      output[index] = clamp(0.393 * r + 0.769 * g + 0.189 * b);
      output[index + 1] = clamp(0.349 * r + 0.686 * g + 0.168 * b);
      output[index + 2] = clamp(0.272 * r + 0.534 * g + 0.131 * b);
    }
    return output;
  }
  const source = copyPixels(pixels);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const totals = [0, 0, 0, 0];
      let count = 0;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = Math.min(width - 1, Math.max(0, x + dx));
          const ny = Math.min(height - 1, Math.max(0, y + dy));
          const offset = (ny * width + nx) * 4;
          totals[0]! += source[offset] ?? 0;
          totals[1]! += source[offset + 1] ?? 0;
          totals[2]! += source[offset + 2] ?? 0;
          totals[3]! += source[offset + 3] ?? 0;
          count += 1;
        }
      }
      const offset = (y * width + x) * 4;
      output[offset] = clamp(totals[0]! / count);
      output[offset + 1] = clamp(totals[1]! / count);
      output[offset + 2] = clamp(totals[2]! / count);
      output[offset + 3] = clamp(totals[3]! / count);
    }
  }
  return output;
}
