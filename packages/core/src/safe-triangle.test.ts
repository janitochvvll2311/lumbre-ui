import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SafeTriangleController,
  isPointInRect,
  isPointInSafeLoop,
  type SafeTriangleRect,
} from './safe-triangle.js';

const rect: SafeTriangleRect = { left: 100, top: 0, right: 200, bottom: 100 };

function createSubmenu(): HTMLElement {
  const submenu = document.createElement('div');
  document.body.append(submenu);
  vi.spyOn(submenu, 'getBoundingClientRect').mockReturnValue({
    ...rect,
    width: rect.right - rect.left,
    height: rect.bottom - rect.top,
    x: rect.left,
    y: rect.top,
    toJSON: () => ({}),
  } as DOMRect);
  return submenu;
}

function pointerMove(x: number, y: number): void {
  document.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: x, clientY: y }));
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('safe loop geometry', () => {
  it('accepts points inside the submenu', () => {
    expect(isPointInRect(rect, { x: 150, y: 50 })).toBe(true);
    expect(isPointInSafeLoop({ x: 0, y: 50 }, rect, { x: 150, y: 50 })).toBe(true);
  });

  it('accepts points between the origin and the submenu', () => {
    expect(isPointInSafeLoop({ x: 0, y: 50 }, rect, { x: 60, y: 50 })).toBe(true);
  });

  it('rejects points outside the loop', () => {
    expect(isPointInSafeLoop({ x: 0, y: 50 }, rect, { x: 60, y: 150 })).toBe(false);
  });
});

describe('SafeTriangleController', () => {
  it('closes after the grace period when the pointer does not move', () => {
    const submenu = createSubmenu();
    const onClose = vi.fn();
    const controller = new SafeTriangleController({ submenu: () => submenu, onClose });

    controller.leave({ x: 0, y: 50 });
    vi.advanceTimersByTime(50);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(controller.active).toBe(false);
  });

  it('stays open while the pointer moves through the loop', () => {
    const submenu = createSubmenu();
    const onClose = vi.fn();
    const controller = new SafeTriangleController({ submenu: () => submenu, onClose });

    controller.leave({ x: 0, y: 50 });
    pointerMove(60, 50);
    vi.advanceTimersByTime(50);

    expect(onClose).not.toHaveBeenCalled();
    expect(controller.active).toBe(true);

    pointerMove(60, 150);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(controller.active).toBe(false);
  });

  it('enters the submenu and stops tracking', () => {
    const submenu = createSubmenu();
    const onClose = vi.fn();
    const onEnter = vi.fn();
    const controller = new SafeTriangleController({
      submenu: () => submenu,
      onClose,
      onEnter,
    });

    controller.leave({ x: 0, y: 50 });
    pointerMove(150, 50);

    expect(onEnter).toHaveBeenCalledTimes(1);
    expect(controller.active).toBe(false);

    vi.advanceTimersByTime(100);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('can be cancelled when the pointer returns to the trigger', () => {
    const submenu = createSubmenu();
    const onClose = vi.fn();
    const controller = new SafeTriangleController({ submenu: () => submenu, onClose });

    controller.leave({ x: 0, y: 50 });
    controller.cancel();
    vi.advanceTimersByTime(100);

    expect(onClose).not.toHaveBeenCalled();
  });

  it('waits for the submenu surface while it is still open', () => {
    let submenu: HTMLElement | null = null;
    const onClose = vi.fn();
    const onEnter = vi.fn();
    const controller = new SafeTriangleController({
      submenu: () => submenu,
      isActive: () => true,
      onClose,
      onEnter,
    });

    controller.leave({ x: 0, y: 50 });
    vi.advanceTimersByTime(50);

    expect(onClose).not.toHaveBeenCalled();
    expect(controller.active).toBe(true);

    submenu = createSubmenu();
    pointerMove(150, 50);
    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it('treats contains() observations as pointer movement', () => {
    const submenu = createSubmenu();
    const onClose = vi.fn();
    const controller = new SafeTriangleController({ submenu: () => submenu, onClose });

    controller.leave({ x: 0, y: 50 });
    expect(controller.contains({ x: 60, y: 50 })).toBe(true);
    vi.advanceTimersByTime(50);

    expect(onClose).not.toHaveBeenCalled();
    expect(controller.active).toBe(true);
  });

  it('reports whether a point is inside the safe loop while tracking', () => {
    const submenu = createSubmenu();
    const controller = new SafeTriangleController({ submenu: () => submenu, onClose: vi.fn() });

    expect(controller.contains({ x: 60, y: 50 })).toBe(false);

    controller.leave({ x: 0, y: 50 });
    expect(controller.contains({ x: 60, y: 50 })).toBe(true);
    expect(controller.contains({ x: 150, y: 50 })).toBe(true);
    expect(controller.contains({ x: 60, y: 150 })).toBe(false);

    controller.cancel();
    expect(controller.contains({ x: 60, y: 50 })).toBe(false);
    expect(controller.contains({ x: 150, y: 50 })).toBe(true);
  });

  it('notifies entry even when the submenu was opened without tracking', () => {
    const submenu = createSubmenu();
    const onEnter = vi.fn();
    const controller = new SafeTriangleController({
      submenu: () => submenu,
      onClose: vi.fn(),
      onEnter,
    });

    controller.enter();

    expect(onEnter).toHaveBeenCalledTimes(1);
  });
});
