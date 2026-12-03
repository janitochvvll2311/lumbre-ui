import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DESKTOP_MIN,
  TABLET_MIN,
  ViewportController,
  resolveViewport,
} from './viewport.js';

afterEach(() => {
  document.body.replaceChildren();
  delete document.documentElement.dataset.viewport;
  delete document.documentElement.dataset.viewportMode;
});

describe('resolveViewport', () => {
  it('follows the width in auto mode', () => {
    expect(resolveViewport('auto', TABLET_MIN - 1)).toBe('mobile');
    expect(resolveViewport('auto', TABLET_MIN)).toBe('tablet');
    expect(resolveViewport('auto', DESKTOP_MIN - 1)).toBe('tablet');
    expect(resolveViewport('auto', DESKTOP_MIN)).toBe('desktop');
  });

  it('honours a pinned mode regardless of width', () => {
    expect(resolveViewport('mobile', 1600)).toBe('mobile');
    expect(resolveViewport('desktop', 320)).toBe('desktop');
    expect(resolveViewport('tablet', 320)).toBe('tablet');
  });

  it('accepts custom breakpoints', () => {
    expect(resolveViewport('auto', 500, { tabletMin: 400, desktopMin: 900 })).toBe('tablet');
    expect(resolveViewport('auto', 950, { tabletMin: 400, desktopMin: 900 })).toBe('desktop');
  });
});

describe('ViewportController', () => {
  function createHost() {
    return Object.assign(document.createElement('div'), {
      addController: vi.fn(),
      requestUpdate: vi.fn(),
      removeController: vi.fn(),
      updateComplete: Promise.resolve(true),
    }) as unknown as ConstructorParameters<typeof ViewportController>[0];
  }

  it('reflects once without feeding its own attribute back', async () => {
    document.documentElement.dataset.viewport = 'desktop';
    const host = createHost();
    document.body.append(host);

    const mutations: MutationRecord[] = [];
    const observer = new MutationObserver((records) => mutations.push(...records));
    observer.observe(host, { attributes: true, attributeFilter: ['data-viewport'] });

    const controller = new ViewportController(host, { reflect: true });
    controller.hostConnected();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(host.dataset.viewport).toBe('desktop');
    expect(mutations).toHaveLength(1);

    document.documentElement.dataset.viewport = 'mobile';
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(controller.current).toBe('mobile');
    expect(host.dataset.viewport).toBe('mobile');

    controller.hostDisconnected();
    observer.disconnect();
  });

  it('reads the closest viewport ancestor', () => {
    const section = document.createElement('section');
    section.dataset.viewport = 'tablet';
    const host = createHost();
    section.append(host);
    document.body.append(section);

    const controller = new ViewportController(host);
    controller.hostConnected();

    expect(controller.current).toBe('tablet');
    controller.hostDisconnected();
  });
});
