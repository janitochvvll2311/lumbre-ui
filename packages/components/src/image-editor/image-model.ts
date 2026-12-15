/** Normalized crop rectangle with values between 0 and 1. */
export interface ImageCrop {
  /** Left offset as a fraction of the source width. */
  x: number;
  /** Top offset as a fraction of the source height. */
  y: number;
  /** Width as a fraction of the source width. */
  width: number;
  /** Height as a fraction of the source height. */
  height: number;
}

/** Color adjustments as percentages; `100` keeps the source unchanged. */
export interface ImageAdjustments {
  /** Brightness percentage, clamped to 0–200. */
  brightness: number;
  /** Contrast percentage, clamped to 0–200. */
  contrast: number;
  /** Saturation percentage, clamped to 0–200. */
  saturation: number;
}

/** Serializable image editing state. */
export interface ImageEditorDocument {
  /** Image URL or data/blob URL. */
  src: string;
  /** Alternative text for the preview. */
  alt?: string;
  /** Clockwise rotation in degrees, normalized to 0–359. */
  rotation?: number;
  /** Mirrors horizontally. */
  flipX?: boolean;
  /** Mirrors vertically. */
  flipY?: boolean;
  /** Preview zoom between 1 and 3. */
  zoom?: number;
  /** Normalized crop rectangle; defaults to the full image. */
  crop?: ImageCrop;
  /** Color adjustments. */
  adjustments?: ImageAdjustments;
}

/** Named crop presets. */
export const CROP_PRESETS: Readonly<Record<string, ImageCrop>> = {
  full: { x: 0, y: 0, width: 1, height: 1 },
  square: { x: 0, y: 0.125, width: 1, height: 0.75 },
  wide: { x: 0, y: 0.2, width: 1, height: 0.6 },
  portrait: { x: 0.2, y: 0, width: 0.6, height: 1 },
};

const DEFAULT_ADJUSTMENTS: ImageAdjustments = { brightness: 100, contrast: 100, saturation: 100 };

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/** Creates an empty or initialized image document with safe defaults. */
export function createImageDocument(src = '', alt = ''): ImageEditorDocument {
  return {
    src,
    alt,
    rotation: 0,
    flipX: false,
    flipY: false,
    zoom: 1,
    crop: { ...CROP_PRESETS.full! },
    adjustments: { ...DEFAULT_ADJUSTMENTS },
  };
}

/** Clamps a crop rectangle to the unit square with positive dimensions. */
export function normalizeCrop(crop?: Partial<ImageCrop>): ImageCrop {
  const width = clamp(crop?.width ?? 1, 0.01, 1);
  const height = clamp(crop?.height ?? 1, 0.01, 1);
  const x = clamp(crop?.x ?? 0, 0, 1 - width);
  const y = clamp(crop?.y ?? 0, 0, 1 - height);
  return { x, y, width, height };
}

/** Clamps adjustments to the supported percentages. */
export function normalizeAdjustments(adjustments?: Partial<ImageAdjustments>): ImageAdjustments {
  const value = (input: number | undefined): number =>
    typeof input === 'number' && Number.isFinite(input) ? clamp(input, 0, 200) : 100;
  return {
    brightness: value(adjustments?.brightness),
    contrast: value(adjustments?.contrast),
    saturation: value(adjustments?.saturation),
  };
}

/** Normalizes rotation to 0–359 degrees. */
export function normalizeRotation(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return ((Math.round(value) % 360) + 360) % 360;
}

/** Whether an image source is safe to place in an `<img>` element. */
export function isSafeImageSource(src: string): boolean {
  const value = src.trim();
  if (value === '') return false;
  // Browsers strip control characters and whitespace while parsing URL schemes.
  let compact = '';
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code > 0x20 && code !== 0x7f) compact += char;
  }
  if (/^(?:javascript|vbscript|data:text\/html):/i.test(compact)) return false;
  return (
    /^(?:https?:|data:image\/|blob:|\.?\/|#)/i.test(compact) ||
    !/^[a-z][a-z0-9+.-]*:/i.test(compact)
  );
}

/** Returns the preset key matching a crop rectangle, or `custom` for other crops. */
export function cropPresetKey(crop: ImageCrop): string {
  for (const [key, preset] of Object.entries(CROP_PRESETS)) {
    if (
      Math.abs(preset.x - crop.x) < 0.001 &&
      Math.abs(preset.y - crop.y) < 0.001 &&
      Math.abs(preset.width - crop.width) < 0.001 &&
      Math.abs(preset.height - crop.height) < 0.001
    ) {
      return key;
    }
  }
  return 'custom';
}

/** Returns a normalized copy of a document. */
export function normalizeImageDocument(document: ImageEditorDocument): ImageEditorDocument {
  return {
    src: typeof document.src === 'string' ? document.src : '',
    alt: typeof document.alt === 'string' ? document.alt : '',
    rotation: normalizeRotation(document.rotation ?? 0),
    flipX: Boolean(document.flipX),
    flipY: Boolean(document.flipY),
    zoom: clamp(document.zoom ?? 1, 1, 3),
    crop: normalizeCrop(document.crop),
    adjustments: normalizeAdjustments(document.adjustments),
  };
}
