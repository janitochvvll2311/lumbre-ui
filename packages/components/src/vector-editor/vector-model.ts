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

function finiteNumber(value: unknown): number | null {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

/** Validates and normalizes untrusted JSON into a vector document. */
export function normalizeVectorDocument(input: unknown): VectorDocument | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as {
    width?: unknown;
    height?: unknown;
    objects?: unknown;
  };
  const width = finiteNumber(raw.width);
  const height = finiteNumber(raw.height);
  if (width === null || height === null || width <= 0 || height <= 0) return null;
  if (!Array.isArray(raw.objects)) return null;
  const ids = new Set<string>();
  const objects: VectorObject[] = [];
  raw.objects.forEach((entry, index) => {
    if (!entry || typeof entry !== 'object') return;
    const item = entry as Record<string, unknown>;
    const type = item.type;
    if (type !== 'rect' && type !== 'ellipse' && type !== 'path') return;
    const x = finiteNumber(item.x);
    const y = finiteNumber(item.y);
    const objectWidth = finiteNumber(item.width);
    const objectHeight = finiteNumber(item.height);
    if (x === null || y === null || objectWidth === null || objectHeight === null) return;
    let id =
      typeof item.id === 'string' && item.id.trim() !== '' ? item.id.trim() : `object-${index + 1}`;
    while (ids.has(id)) id = `${id}-copy`;
    ids.add(id);
    const object: VectorObject = {
      id,
      type,
      x,
      y,
      width: Math.max(1, objectWidth),
      height: Math.max(1, objectHeight),
    };
    const rotation = finiteNumber(item.rotation);
    if (rotation !== null) object.rotation = ((rotation % 360) + 360) % 360;
    if (typeof item.path === 'string') object.path = item.path;
    if (typeof item.fill === 'string' && item.fill.trim() !== '') object.fill = item.fill;
    if (typeof item.stroke === 'string' && item.stroke.trim() !== '') object.stroke = item.stroke;
    const strokeWidth = finiteNumber(item.strokeWidth);
    if (strokeWidth !== null && strokeWidth > 0) object.strokeWidth = strokeWidth;
    objects.push(object);
  });
  return { width, height, objects };
}

/** Serializes a normalized document as pretty JSON. */
export function serializeVectorDocument(document: VectorDocument): string {
  const normalized = normalizeVectorDocument(document) ?? {
    width: 320,
    height: 200,
    objects: [],
  };
  return JSON.stringify(normalized, null, 2);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Renders a document to standalone SVG markup. */
export function vectorDocumentToSvg(document: VectorDocument, label = ''): string {
  const normalized = normalizeVectorDocument(document) ?? {
    width: 320,
    height: 200,
    objects: [],
  };
  const shapes = normalized.objects
    .map((object) => {
      const rotation = object.rotation ?? 0;
      const transform = `translate(${object.x} ${object.y}) rotate(${rotation} ${object.width / 2} ${object.height / 2})`;
      const attrs = [
        `data-object-id="${escapeXml(object.id)}"`,
        object.fill ? `fill="${escapeXml(object.fill)}"` : 'fill="none"',
        `stroke="${escapeXml(object.stroke ?? '#16181d')}"`,
        `stroke-width="${object.strokeWidth ?? 1.5}"`,
      ].join(' ');
      if (object.type === 'ellipse') {
        return `<ellipse transform="${transform}" cx="${object.width / 2}" cy="${object.height / 2}" rx="${object.width / 2}" ry="${object.height / 2}" ${attrs} />`;
      }
      if (object.type === 'path') {
        const d = escapeXml(object.path ?? '');
        return `<path transform="${transform}" d="${d}" ${attrs} />`;
      }
      return `<rect transform="${transform}" width="${object.width}" height="${object.height}" ${attrs} />`;
    })
    .join('\n  ');
  const title = label ? `<title>${escapeXml(label)}</title>\n  ` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${normalized.width} ${normalized.height}">\n  ${title}${shapes}\n</svg>`;
}
