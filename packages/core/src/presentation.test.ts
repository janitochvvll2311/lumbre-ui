import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  PresentationController,
  resolvePresentation,
  type PresentationHost,
} from './presentation.js';
import type { Viewport, ViewportController, ViewportMode } from './viewport.js';

function createHost() {
  const host = document.createElement('div') as unknown as PresentationHost;
  host.addController = vi.fn();
  host.requestUpdate = vi.fn();
  document.body.append(host);
  return host;
}

function fakeViewport(current: Viewport): ViewportController {
  return {
    current,
    subscribe: (listener: (viewport: Viewport, mode: ViewportMode) => void) => {
      listener(current, current);
      return () => {};
    },
  } as unknown as ViewportController;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('resolvePresentation', () => {
  it('uses a sheet on mobile regardless of width', () => {
    expect(resolvePresentation('auto', 'mobile', 1200)).toBe('sheet');
  });

  it('keeps a popover on a narrow desktop container by default', () => {
    expect(resolvePresentation('auto', 'desktop', 400)).toBe('popover');
  });

  it('uses a sheet in a narrow container when sheetMinWidth is set', () => {
    expect(resolvePresentation('auto', 'desktop', 400, 448)).toBe('sheet');
    expect(resolvePresentation('auto', 'desktop', 800, 448)).toBe('popover');
  });

  it('uses a popover on a wide desktop container', () => {
    expect(resolvePresentation('auto', 'desktop', 800)).toBe('popover');
  });

  it('honours an explicit request', () => {
    expect(resolvePresentation('popover', 'mobile', 300)).toBe('popover');
    expect(resolvePresentation('sheet', 'desktop', 1200)).toBe('sheet');
  });
});

describe('PresentationController', () => {
  it('reflects the resolved presentation', () => {
    const host = createHost();
    const controller = new PresentationController(host, {
      viewport: fakeViewport('mobile'),
    });

    controller.hostConnected();

    expect(controller.current).toBe('sheet');
    expect(host.dataset.presentation).toBe('sheet');
  });

  it('honours an explicit presentation', () => {
    const host = createHost();
    const controller = new PresentationController(host, {
      presentation: 'popover',
      viewport: fakeViewport('mobile'),
    });

    controller.hostConnected();

    expect(controller.current).toBe('popover');
    expect(host.dataset.presentation).toBe('popover');
  });

  it('ignores the host width on desktop unless sheetMinWidth is set', () => {
    const host = createHost();
    const controller = new PresentationController(host, {
      viewport: fakeViewport('desktop'),
    });

    controller.hostConnected();

    expect(controller.current).toBe('popover');
  });

  it('updates when the presentation is set', () => {
    const host = createHost();
    const controller = new PresentationController(host, {
      viewport: fakeViewport('desktop'),
    });

    controller.hostConnected();
    controller.setPresentation('sheet');

    expect(controller.current).toBe('sheet');
    expect(host.dataset.presentation).toBe('sheet');
  });
});
