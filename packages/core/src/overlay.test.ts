import { afterEach, describe, expect, it, vi } from 'vitest';
import { OverlayController, type OverlayHost } from './overlay.js';

function createHost() {
  const host = document.createElement('div') as unknown as OverlayHost;
  host.addController = vi.fn();
  host.requestUpdate = vi.fn();
  document.body.append(host);
  return host;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('OverlayController', () => {
  it('opens, closes and toggles', () => {
    const host = createHost();
    const controller = new OverlayController(host);

    controller.show();
    expect(controller.open).toBe(true);

    controller.hide();
    expect(controller.open).toBe(false);

    controller.toggle();
    expect(controller.open).toBe(true);
  });

  it('calls the open and close callbacks', () => {
    const host = createHost();
    const onOpen = vi.fn();
    const onClose = vi.fn();
    const controller = new OverlayController(host, { onOpen, onClose });

    controller.show();
    controller.hide();

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('restores focus to the trigger', () => {
    const host = createHost();
    const trigger = document.createElement('button');
    document.body.append(trigger);
    const controller = new OverlayController(host);

    controller.show(trigger);
    controller.hide();

    expect(document.activeElement).toBe(trigger);
  });

  it('can skip focus restoration', () => {
    const host = createHost();
    const trigger = document.createElement('button');
    document.body.append(trigger);
    const controller = new OverlayController(host, { restoreFocus: false });

    controller.show(trigger);
    controller.hide();

    expect(document.activeElement).not.toBe(trigger);
  });
});
