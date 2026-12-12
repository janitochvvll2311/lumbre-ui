import type { ResizeOrientation } from '@lumbre-ui/core';

/** Element that participates in percentage-based panel resizing. */
export interface ResizablePanelNode extends HTMLElement {
  size: number;
  minSize: number;
  maxSize: number;
}

/** Detail of `lm-panel-resize-limit`. */
export interface PanelResizeLimitDetail {
  /** Element whose size was constrained. */
  target: ResizablePanelNode;
  /** Layout role of the target. */
  kind: 'panel' | 'zone' | 'group';
  /** Resize axis. */
  orientation: ResizeOrientation;
  /** Size requested before clamping, as a percentage. */
  requested: number;
  /** Minimum allowed percentage. */
  min: number;
  /** Maximum allowed percentage. */
  max: number;
  /** Final clamped percentage. */
  size: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Resolves the effective percentage limits for a resizable element. */
export function limitsOf(element: ResizablePanelNode): { min: number; max: number } {
  const min = Number.isFinite(element.minSize) ? Math.max(0, element.minSize) : 0;
  const max = Number.isFinite(element.maxSize)
    ? Math.max(min, Math.min(100, element.maxSize))
    : 100;
  return { min, max };
}

/**
 * Fits desired sizes into each element's min/max limits and a total.
 *
 * Returns the clamped sizes and the elements that were requested outside their
 * allowed range, so the owner can emit `lm-panel-resize-limit`.
 */
export function fitSizes(
  desired: number[],
  children: ResizablePanelNode[],
  total = 100,
): {
  sizes: number[];
  limited: Array<{ index: number; requested: number; size: number }>;
} {
  const limits = children.map(limitsOf);
  const requested = desired.slice();
  const sizes = desired.map((value, index) => clamp(value, limits[index]!.min, limits[index]!.max));

  let delta = total - sizes.reduce((sum, value) => sum + value, 0);
  for (let pass = 0; pass < 8 && Math.abs(delta) > 0.001; pass += 1) {
    const adjustable = sizes.map((value, index) =>
      delta > 0 ? value < limits[index]!.max - 0.001 : value > limits[index]!.min + 0.001,
    );
    const count = adjustable.filter(Boolean).length;
    if (count === 0) break;
    const share = delta / count;
    for (const [index, value] of sizes.entries()) {
      if (adjustable[index]) {
        sizes[index] = clamp(value + share, limits[index]!.min, limits[index]!.max);
      }
    }
    delta = total - sizes.reduce((sum, value) => sum + value, 0);
  }

  const limited = requested.flatMap((value, index) => {
    const { min, max } = limits[index]!;
    if (value < min - 0.001 || value > max + 0.001) {
      return [{ index, requested: value, size: sizes[index]! }];
    }
    return [];
  });

  return { sizes, limited };
}

/** Emits the public limit event from the element whose size was constrained. */
export function emitResizeLimit(
  target: ResizablePanelNode,
  kind: PanelResizeLimitDetail['kind'],
  orientation: ResizeOrientation,
  requested: number,
  limits: { min: number; max: number },
  size: number,
): void {
  target.dispatchEvent(
    new CustomEvent<PanelResizeLimitDetail>('lm-panel-resize-limit', {
      bubbles: true,
      composed: true,
      detail: {
        target,
        kind,
        orientation,
        requested,
        min: limits.min,
        max: limits.max,
        size,
      },
    }),
  );
}

/** Infers the layout role of a resize target. */
export function resizeKind(element: ResizablePanelNode): PanelResizeLimitDetail['kind'] {
  if (element.localName === 'lm-panel') return 'panel';
  if (element.localName === 'lm-panel-zone') return 'zone';
  return 'group';
}
