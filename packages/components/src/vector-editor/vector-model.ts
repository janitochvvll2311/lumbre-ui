/** Shape kinds supported by the vector document model. */
export type VectorObjectType = 'rect' | 'ellipse' | 'path';

/** One editable object in local coordinates `[0, width] × [0, height]`. */
export interface VectorObject {
  /** Stable identifier unique within the document. */
  id: string;
  /** Shape kind. */
  type: VectorObjectType;
  /** Left or translation x in document units. */
  x: number;
  /** Top or translation y in document units. */
  y: number;
  /** Width of the object box. */
  width: number;
  /** Height of the object box. */
  height: number;
  /** Rotation in degrees around the box center. */
  rotation?: number;
  /** Path data in local box coordinates; used by `path` objects. */
  path?: string;
  /** Fill color or CSS color expression. */
  fill?: string;
  /** Stroke color or CSS color expression. */
  stroke?: string;
  /** Stroke width in document units. */
  strokeWidth?: number;
}

/** Serializable vector document. */
export interface VectorDocument {
  /** Document width in SVG user units. */
  width: number;
  /** Document height in SVG user units. */
  height: number;
  /** Objects in paint order, back to front. */
  objects: readonly VectorObject[];
}

/** Snaps a value to a grid step; a non-positive step leaves it unchanged. */
export function snapValue(value: number, step: number): number {
  if (!Number.isFinite(step) || step <= 0) return value;
  return Math.round(value / step) * step;
}

/** Moves an object by a delta, snapping the resulting position when requested. */
export function moveObject(object: VectorObject, dx: number, dy: number, snap = 0): VectorObject {
  return {
    ...object,
    x: snapValue(object.x + dx, snap),
    y: snapValue(object.y + dy, snap),
  };
}

/** Resizes an object box, keeping positive dimensions and optional snapping. */
export function resizeObject(
  object: VectorObject,
  width: number,
  height: number,
  snap = 0,
): VectorObject {
  const safeWidth = Number.isFinite(width) && width > 0 ? width : 1;
  const safeHeight = Number.isFinite(height) && height > 0 ? height : 1;
  return {
    ...object,
    width: Math.max(1, snapValue(safeWidth, snap)),
    height: Math.max(1, snapValue(safeHeight, snap)),
  };
}

/** Rotates an object around its center and snaps the angle when requested. */
export function rotateObject(object: VectorObject, degrees: number, snap = 0): VectorObject {
  const normalized = ((degrees % 360) + 360) % 360;
  return {
    ...object,
    rotation: snapValue(normalized, snap),
  };
}

/** Topmost object under a document-space point, or `null`. */
export function hitTest(document: VectorDocument, x: number, y: number): VectorObject | null {
  for (let index = document.objects.length - 1; index >= 0; index -= 1) {
    const object = document.objects[index];
    if (!object) continue;
    const cx = object.x + object.width / 2;
    const cy = object.y + object.height / 2;
    const angle = ((object.rotation ?? 0) * Math.PI) / 180;
    const cos = Math.cos(-angle);
    const sin = Math.sin(-angle);
    const dx = x - cx;
    const dy = y - cy;
    const localX = dx * cos - dy * sin + object.width / 2;
    const localY = dx * sin + dy * cos + object.height / 2;
    if (localX < 0 || localY < 0 || localX > object.width || localY > object.height) continue;
    if (object.type === 'ellipse') {
      const rx = object.width / 2;
      const ry = object.height / 2;
      const nx = (localX - rx) / rx;
      const ny = (localY - ry) / ry;
      if (nx * nx + ny * ny > 1) continue;
    }
    return object;
  }
  return null;
}

/** Builds an SVG path string for a document-space grid. */
export function gridPath(width: number, height: number, step: number): string {
  if (!Number.isFinite(step) || step <= 0 || width <= 0 || height <= 0) return '';
  const parts: string[] = [];
  for (let x = step; x < width; x += step) {
    parts.push(`M${x} 0V${height}`);
  }
  for (let y = step; y < height; y += step) {
    parts.push(`M0 ${y}H${width}`);
  }
  return parts.join(' ');
}

/** Finds an object by id. */
export function findVectorObject(
  document: VectorDocument,
  id: string | null,
): VectorObject | undefined {
  if (id === null) return undefined;
  return document.objects.find((object) => object.id === id);
}

/** Replaces an object by id, returning a new document. */
export function replaceVectorObject(
  document: VectorDocument,
  object: VectorObject,
): VectorDocument {
  return {
    ...document,
    objects: document.objects.map((entry) => (entry.id === object.id ? object : entry)),
  };
}
