import { afterEach, describe, expect, it, vi } from 'vitest';
import { ResizeGesture } from './resizable.js';

function createHost(): HTMLElement {
  const host = document.createElement('div');
  document.body.append(host);
  return host;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('ResizeGesture', () => {
  it('reports horizontal percentage deltas and cleanup', () => {
    const host = createHost();
    const origin = document.createElement('div');
    origin.getBoundingClientRect = () =>
      ({
        width: 400,
        height: 200,
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 400,
        bottom: 200,
      }) as DOMRect;
    const onStart = vi.fn();
    const onResize = vi.fn();
    const onEnd = vi.fn();
    const controller = new ResizeGesture(host, {
      orientation: () => 'horizontal',
      origin: () => origin,
      onStart,
      onResize,
      onEnd,
    });

    controller.start(
      1,
      new PointerEvent('pointerdown', { button: 0, isPrimary: true, clientX: 100, clientY: 50 }),
    );
    expect(controller.active).toBe(true);
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 200, clientY: 50 }));
    document.dispatchEvent(new PointerEvent('pointerup'));

    expect(controller.active).toBe(false);
    expect(onStart).toHaveBeenCalledWith(1, expect.any(PointerEvent));
    expect(onResize).toHaveBeenCalledWith(1, 25, expect.any(PointerEvent));
    expect(onEnd).toHaveBeenCalledOnce();
  });

  it('reports vertical deltas and ignores non-primary pointers', () => {
    const host = createHost();
    const origin = document.createElement('div');
    origin.getBoundingClientRect = () =>
      ({
        width: 400,
        height: 200,
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 400,
        bottom: 200,
      }) as DOMRect;
    const onResize = vi.fn();
    const controller = new ResizeGesture(host, {
      orientation: () => 'vertical',
      origin: () => origin,
      onResize,
    });

    controller.start(0, new PointerEvent('pointerdown', { isPrimary: false }));
    document.dispatchEvent(new PointerEvent('pointermove', { clientY: 100 }));
    expect(onResize).not.toHaveBeenCalled();

    controller.start(
      0,
      new PointerEvent('pointerdown', { button: 0, isPrimary: true, clientX: 0, clientY: 0 }),
    );
    document.dispatchEvent(new PointerEvent('pointermove', { clientY: 50 }));
    expect(onResize).toHaveBeenCalledWith(0, 25, expect.any(PointerEvent));
  });
});
