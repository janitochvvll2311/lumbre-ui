import { prefersReducedMotion } from './media.js';

export interface ReorderDetail<T extends HTMLElement = HTMLElement> {
  item: T;
  from: number;
  to: number;
}

export interface ReorderControllerOptions<T extends HTMLElement = HTMLElement> {
  /** Items in their current DOM order. */
  items: () => readonly T[];
  /** Whether the controller should start new drags. Defaults to always. */
  enabled?: () => boolean;
  /** Items that cannot start a drag or receive a drop. */
  canDrag?: (item: T) => boolean;
  /**
   * Optional drag handle. When provided, a drag only starts from this element
   * and a `null` handle disables dragging for that item.
   */
  handle?: (item: T) => Element | null;
  /** Extra elements moved and animated with each item, such as tab panels. */
  companions?: (item: T) => readonly Element[];
  /** Called after a pointer drag changed the order. */
  onReorder?: (detail: ReorderDetail<T>) => void;
  /** Called when a drag starts moving after the threshold. */
  onDragStart?: (item: T) => void;
  /** Called when a drag ends, whether or not the order changed. */
  onDragEnd?: () => void;
  /** Pixels before a pointer drag starts. Defaults to 4. */
  threshold?: number;
  /** Primary reorder axis. Defaults to `x`. */
  axis?: 'x' | 'y';
  /**
   * Resolves the item under a point. Defaults to `document.elementFromPoint`.
   * Provide a layout-based resolver when items are animated and hit testing
   * would follow their transforms.
   */
  targetAtPoint?: (x: number, y: number) => T | null;
  /** Layout rectangle used for horizontal before/after decisions. */
  rectOf?: (item: T) => DOMRectReadOnly;
  /** Animate the dragged item too. Defaults to `false`. */
  animateDragged?: boolean;
  /** Flip animation duration in milliseconds. Defaults to 160. */
  duration?: number;
  /** Flip animation easing. */
  easing?: string;
}

interface DragState<T extends HTMLElement> {
  item: T;
  from: number;
  startX: number;
  startY: number;
  moved: boolean;
}

/**
 * Pointer reordering for a flat list of elements.
 *
 * It owns the drag lifecycle, optional drag handles, companion moves and the
 * FLIP animation. The consumer owns item semantics, selection and any keyboard
 * interaction. `move()` is public so keyboard reordering can reuse the same
 * DOM and animation path.
 */
export class ReorderController<T extends HTMLElement = HTMLElement> {
  private readonly host: HTMLElement;
  private readonly options: ReorderControllerOptions<T>;
  private drag: DragState<T> | null = null;
  private suppressClick = false;

  constructor(host: HTMLElement, options: ReorderControllerOptions<T>) {
    this.host = host;
    this.options = options;
    host.addEventListener('pointerdown', this.handlePointerDown);
  }

  /** Whether a pointer drag is active. */
  get dragging(): boolean {
    return this.drag?.moved === true;
  }

  /** Moves an item relative to a target, with optional companion elements. */
  move(item: T, target: T, after: boolean, skipAnimationFor?: T): void {
    const reduceMotion = prefersReducedMotion();
    const duration = this.options.duration ?? 160;
    const easing = this.options.easing ?? 'cubic-bezier(0.2, 0, 0, 1)';
    const before = new Map<T, DOMRect>();

    if (!reduceMotion) {
      for (const current of this.options.items()) {
        for (const animation of current.getAnimations?.() ?? []) animation.cancel();
        before.set(current, current.getBoundingClientRect());
      }
    }

    if (after) this.host.insertBefore(item, target.nextSibling);
    else this.host.insertBefore(item, target);
    this.moveCompanions(item, target, after);

    if (reduceMotion) return;

    for (const current of this.options.items()) {
      if (current === skipAnimationFor) continue;
      const previous = before.get(current);
      if (!previous || typeof current.animate !== 'function') continue;
      const next = current.getBoundingClientRect();
      const x = previous.left - next.left;
      const y = previous.top - next.top;
      if (x === 0 && y === 0) continue;
      current.animate(
        [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'translate(0, 0)' }],
        { duration, easing },
      );
    }
  }

  destroy(): void {
    this.host.removeEventListener('pointerdown', this.handlePointerDown);
    this.stopDrag();
  }

  private moveCompanions(item: T, target: T, after: boolean): void {
    const companions = this.options.companions?.(item) ?? [];
    const targetCompanions = this.options.companions?.(target) ?? [];

    for (let index = 0; index < companions.length; index += 1) {
      const companion = companions[index]!;
      const targetCompanion = targetCompanions[index];
      if (targetCompanion) {
        this.host.insertBefore(companion, after ? targetCompanion.nextSibling : targetCompanion);
      } else if (after) {
        this.host.insertBefore(companion, item.nextSibling);
      } else {
        this.host.insertBefore(companion, item);
      }
    }
  }

  private findItem(node: EventTarget | null): T | null {
    if (!(node instanceof Node)) return null;
    let current: Node | null = node;
    while (current) {
      const item = this.options.items().find((candidate) => candidate === current);
      if (item) return item;
      const root = current.getRootNode();
      current = root instanceof ShadowRoot ? root.host : current.parentNode;
    }
    return null;
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    if (this.options.enabled && !this.options.enabled()) return;

    const item = this.findItem(
      event.composedPath().find((node): node is Element => node instanceof Element) ?? null,
    );
    if (!item || this.options.canDrag?.(item) === false) return;

    const handle = this.options.handle?.(item);
    if (this.options.handle) {
      const path = event.composedPath();
      if (!handle || !path.includes(handle)) return;
      event.preventDefault();
    }

    this.drag = {
      item,
      from: this.options.items().indexOf(item),
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
    this.suppressClick = false;
    document.addEventListener('pointermove', this.handlePointerMove);
    document.addEventListener('pointerup', this.handlePointerUp);
    document.addEventListener('pointercancel', this.handlePointerCancel);
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag) return;

    if (!drag.moved) {
      if (
        Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) <
        (this.options.threshold ?? 4)
      ) {
        return;
      }
      drag.moved = true;
      this.host.setAttribute('data-reordering', '');
      this.options.onDragStart?.(drag.item);
    }

    event.preventDefault();
    const target =
      this.options.targetAtPoint?.(event.clientX, event.clientY) ??
      this.findItem(document.elementFromPoint(event.clientX, event.clientY));
    if (!target || target === drag.item || this.options.canDrag?.(target) === false) return;

    const rect = this.options.rectOf?.(target) ?? target.getBoundingClientRect();
    const after =
      this.options.axis === 'y'
        ? event.clientY > rect.top + rect.height / 2
        : event.clientX > rect.left + rect.width / 2;
    this.move(drag.item, target, after, this.options.animateDragged ? undefined : drag.item);
  };

  private readonly handlePointerUp = (): void => {
    const drag = this.drag;
    if (!drag) return;

    if (drag.moved) {
      const to = this.options.items().indexOf(drag.item);
      if (to !== drag.from) {
        this.options.onReorder?.({ item: drag.item, from: drag.from, to });
      }
      this.suppressClick = true;
      window.setTimeout(() => {
        this.suppressClick = false;
      }, 0);
    }

    this.stopDrag();
  };

  private readonly handlePointerCancel = (): void => {
    this.stopDrag();
  };

  private readonly handleClick = (event: MouseEvent): void => {
    if (!this.suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
    this.suppressClick = false;
    window.removeEventListener('click', this.handleClick, true);
  };

  private stopDrag(): void {
    const wasDragging = this.drag?.moved === true;
    this.drag = null;
    this.host.removeAttribute('data-reordering');
    document.removeEventListener('pointermove', this.handlePointerMove);
    document.removeEventListener('pointerup', this.handlePointerUp);
    document.removeEventListener('pointercancel', this.handlePointerCancel);

    if (wasDragging) {
      window.addEventListener('click', this.handleClick, true);
      window.setTimeout(() => {
        this.suppressClick = false;
        window.removeEventListener('click', this.handleClick, true);
      }, 0);
      this.options.onDragEnd?.();
    }
  }
}
