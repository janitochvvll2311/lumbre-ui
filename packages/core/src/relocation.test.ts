import { afterEach, describe, expect, it, vi } from 'vitest';
import { RelocationGesture } from './relocation.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('RelocationGesture', () => {
  it('tracks target changes, active state and drops', () => {
    const a = document.createElement('section');
    const b = document.createElement('section');
    const onStart = vi.fn();
    const onTargetChange = vi.fn();
    const onDrop = vi.fn();
    const gesture = new RelocationGesture({
      targetAtPoint: (x) => (x > 50 ? b : a),
      onStart,
      onTargetChange,
      onDrop,
    });

    gesture.start(
      new PointerEvent('pointerdown', { button: 0, isPrimary: true, clientX: 10, clientY: 0 }),
    );
    expect(gesture.active).toBe(true);

    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 20, clientY: 0 }));
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 80, clientY: 0 }));
    document.dispatchEvent(new PointerEvent('pointerup', { clientX: 80, clientY: 0 }));

    expect(gesture.active).toBe(false);
    expect(onStart).toHaveBeenCalledOnce();
    expect(onTargetChange).toHaveBeenNthCalledWith(1, a, null, expect.any(PointerEvent));
    expect(onTargetChange).toHaveBeenNthCalledWith(2, b, a, expect.any(PointerEvent));
    expect(onDrop).toHaveBeenCalledWith(b, expect.any(PointerEvent));
  });

  it('cancels with Escape and clears the active state', () => {
    const onCancel = vi.fn();
    const onTargetChange = vi.fn();
    const onDrop = vi.fn();
    const gesture = new RelocationGesture({
      targetAtPoint: () => null,
      onCancel,
      onTargetChange,
      onDrop,
    });

    gesture.start(
      new PointerEvent('pointerdown', { button: 0, isPrimary: true, clientX: 0, clientY: 0 }),
    );
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 20, clientY: 0 }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(gesture.active).toBe(false);
    expect(onCancel).toHaveBeenCalledWith('escape', expect.any(KeyboardEvent));
    expect(onDrop).not.toHaveBeenCalled();
  });
});
