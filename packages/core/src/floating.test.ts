import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PresentationController } from './presentation.js';
import { FloatingController, viewportSize, type FloatingHost } from './floating.js';

function createHost() {
  const host = document.createElement('div') as unknown as FloatingHost;
  host.addController = vi.fn();
  host.requestUpdate = vi.fn();
  Object.defineProperty(host, 'updateComplete', { value: Promise.resolve(true) });
  document.body.append(host);
  return host;
}

function fakePresentation(current: 'popover' | 'sheet' = 'popover') {
  const controller = {
    requested: current,
    current,
    setPresentation: vi.fn((next: 'popover' | 'sheet') => {
      controller.current = next;
    }),
  };
  return controller as unknown as PresentationController;
}

function pointerDown(target: EventTarget = document.body) {
  target.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
}

function escape() {
  document.body.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }),
  );
}

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.overflow = '';
});

describe('FloatingController', () => {
  it('uses the layout viewport size without classic scrollbars', () => {
    const width = Object.getOwnPropertyDescriptor(document.documentElement, 'clientWidth');
    const height = Object.getOwnPropertyDescriptor(document.documentElement, 'clientHeight');

    try {
      Object.defineProperty(document.documentElement, 'clientWidth', {
        configurable: true,
        value: 1000,
      });
      Object.defineProperty(document.documentElement, 'clientHeight', {
        configurable: true,
        value: 700,
      });

      expect(viewportSize()).toEqual({ width: 1000, height: 700 });
    } finally {
      if (width) Object.defineProperty(document.documentElement, 'clientWidth', width);
      else delete (document.documentElement as unknown as { clientWidth?: number }).clientWidth;
      if (height) Object.defineProperty(document.documentElement, 'clientHeight', height);
      else delete (document.documentElement as unknown as { clientHeight?: number }).clientHeight;
    }
  });

  it('opens, closes and toggles', () => {
    const host = createHost();
    const controller = new FloatingController(host);

    controller.show();
    expect(controller.open).toBe(true);

    controller.hide();
    expect(controller.open).toBe(false);

    controller.toggle();
    expect(controller.open).toBe(true);
    controller.hostDisconnected();
  });

  it('calls the open and close callbacks', () => {
    const host = createHost();
    const onOpen = vi.fn();
    const onClose = vi.fn();
    const controller = new FloatingController(host, { onOpen, onClose });

    controller.show();
    controller.hide();

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('restores focus to the anchor element', () => {
    const host = createHost();
    const anchor = document.createElement('button');
    document.body.append(anchor);
    const controller = new FloatingController(host);

    controller.show(anchor);
    controller.hide();

    expect(document.activeElement).toBe(anchor);
  });

  it('updates the focus trigger when shown again with a new anchor', () => {
    const host = createHost();
    const first = document.createElement('button');
    const second = document.createElement('button');
    document.body.append(first, second);
    const controller = new FloatingController(host);

    controller.show(first);
    controller.show(second);
    expect(controller.triggerElement).toBe(second);

    controller.hide();
    expect(document.activeElement).toBe(second);
  });

  it('closes on an outside pointer down and ignores the host', () => {
    const host = createHost();
    const controller = new FloatingController(host);
    controller.show();

    pointerDown(host);
    expect(controller.open).toBe(true);

    pointerDown(document.body);
    expect(controller.open).toBe(false);
  });

  it('closes on Escape', () => {
    const host = createHost();
    const controller = new FloatingController(host);
    controller.show();

    escape();
    expect(controller.open).toBe(false);
  });

  it('locks scroll while modal and restores it on close', () => {
    const host = createHost();
    const controller = new FloatingController(host, { modal: true });

    controller.show();
    expect(document.body.style.overflow).toBe('hidden');

    controller.hide();
    expect(document.body.style.overflow).toBe('');
  });

  it('uses the resolved presentation to decide modality', () => {
    const host = createHost();
    const controller = new FloatingController(host, {
      presentationController: fakePresentation('sheet'),
    });

    expect(controller.resolvedPresentation).toBe('sheet');
    expect(controller.modal).toBe(true);
  });

  it('honours an explicit non-modal request', () => {
    const host = createHost();
    const controller = new FloatingController(host, {
      presentationController: fakePresentation('sheet'),
      modal: false,
    });

    expect(controller.modal).toBe(false);
  });

  it('cleans up when disconnected', () => {
    const host = createHost();
    const controller = new FloatingController(host, { modal: true });
    controller.show();

    controller.hostDisconnected();

    expect(controller.open).toBe(false);
    expect(document.body.style.overflow).toBe('');
    pointerDown(document.body);
    expect(controller.open).toBe(false);
  });

  it('closes only the topmost surface on Escape', () => {
    const firstHost = createHost();
    const secondHost = createHost();
    const first = new FloatingController(firstHost);
    const second = new FloatingController(secondHost);

    first.show();
    second.show();

    escape();
    expect(second.open).toBe(false);
    expect(first.open).toBe(true);

    escape();
    expect(first.open).toBe(false);
  });

  it('lets only the topmost surface react to outside pointer down', () => {
    const firstHost = createHost();
    const secondHost = createHost();
    const first = new FloatingController(firstHost);
    const second = new FloatingController(secondHost);

    first.show();
    second.show();

    pointerDown(document.body);
    expect(second.open).toBe(false);
    expect(first.open).toBe(true);
  });
});
