import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactiveControllerHost } from 'lit';
import { RelocationController } from './relocation.js';

function createHost(): HTMLElement & ReactiveControllerHost {
  const host = document.createElement('div');
  (host as unknown as { addController: () => void }).addController = () => undefined;
  document.body.append(host);
  return host as unknown as HTMLElement & ReactiveControllerHost;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('RelocationController', () => {
  it('tracks target changes and drops', () => {
    const host = createHost();
    const a = document.createElement('section');
    const b = document.createElement('section');
    const onStart = vi.fn();
    const onTargetChange = vi.fn();
    const onDrop = vi.fn();
    const controller = new RelocationController(host, {
      targetAtPoint: (x) => (x > 50 ? b : a),
      onStart,
      onTargetChange,
      onDrop,
    });

    controller.start(
      new PointerEvent('pointerdown', { button: 0, isPrimary: true, clientX: 10, clientY: 0 }),
    );
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 20, clientY: 0 }));
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 80, clientY: 0 }));
    document.dispatchEvent(new PointerEvent('pointerup', { clientX: 80, clientY: 0 }));

    expect(onStart).toHaveBeenCalledOnce();
    expect(onTargetChange).toHaveBeenNthCalledWith(1, a, null, expect.any(PointerEvent));
    expect(onTargetChange).toHaveBeenNthCalledWith(2, b, a, expect.any(PointerEvent));
    expect(onDrop).toHaveBeenCalledWith(b, expect.any(PointerEvent));
  });

  it('cancels with Escape', () => {
    const host = createHost();
    const onCancel = vi.fn();
    const onTargetChange = vi.fn();
    const onDrop = vi.fn();
    const controller = new RelocationController(host, {
      targetAtPoint: () => null,
      onCancel,
      onTargetChange,
      onDrop,
    });

    controller.start(
      new PointerEvent('pointerdown', { button: 0, isPrimary: true, clientX: 0, clientY: 0 }),
    );
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 20, clientY: 0 }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(onCancel).toHaveBeenCalledWith('escape', expect.any(KeyboardEvent));
    expect(onDrop).not.toHaveBeenCalled();
  });
});
