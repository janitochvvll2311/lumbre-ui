import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetViewport, setViewport } from '@test-utils/viewport';
import './window.js';
import type { LmWindow } from './window.js';

function createWindow(): LmWindow {
  const windowElement = document.createElement('lm-window') as LmWindow;
  windowElement.open = true;
  windowElement.heading = 'Inspector';
  windowElement.innerHTML = '<p>Content</p>';
  document.body.append(windowElement);
  return windowElement;
}

afterEach(() => {
  document.body.replaceChildren();
  resetViewport();
});

describe('lm-window', () => {
  it('renders a labelled dialog with the documented parts', async () => {
    const windowElement = createWindow();
    await windowElement.updateComplete;

    const surface = windowElement.shadowRoot?.querySelector<HTMLElement>('[part~="window"]');
    const header = windowElement.shadowRoot?.querySelector<HTMLElement>('[part~="header"]');
    expect(surface?.getAttribute('role')).toBe('dialog');
    expect(surface?.getAttribute('aria-modal')).toBe('false');
    expect(surface?.getAttribute('aria-label')).toBe('Inspector');
    expect(header?.tabIndex).toBe(0);
    expect(windowElement.shadowRoot?.querySelector('[part~="close"]')).not.toBeNull();
    expect(windowElement.shadowRoot?.querySelector('[part~="minimize"]')).not.toBeNull();
    expect(windowElement.shadowRoot?.querySelector('[part~="maximize"]')).not.toBeNull();
  });

  it('can hide the header and close affordance', async () => {
    const windowElement = createWindow();
    windowElement.noHeader = true;
    windowElement.closable = false;
    await windowElement.updateComplete;

    expect(windowElement.shadowRoot?.querySelector('[part~="header"]')).toBeNull();
    expect(windowElement.shadowRoot?.querySelector('[part~="drag-region"]')).not.toBeNull();
    expect(windowElement.shadowRoot?.querySelector('[part~="close"]')).toBeNull();
  });

  it('closes and emits lm-close', async () => {
    const windowElement = createWindow();
    await windowElement.updateComplete;
    const onClose = vi.fn();
    windowElement.addEventListener('lm-close', onClose);

    windowElement.shadowRoot?.querySelector<HTMLButtonElement>('[part~="close"]')?.click();
    await windowElement.updateComplete;

    expect(windowElement.open).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('maximizes, minimizes and restores independently of the controls', async () => {
    const windowElement = createWindow();
    await windowElement.updateComplete;
    const onMaximize = vi.fn();
    const onMinimize = vi.fn();
    const onRestore = vi.fn();
    windowElement.addEventListener('lm-maximize', onMaximize);
    windowElement.addEventListener('lm-minimize', onMinimize);
    windowElement.addEventListener('lm-restore', onRestore);

    expect(windowElement.maximizedEffective).toBe(false);
    windowElement.shadowRoot?.querySelector<HTMLButtonElement>('[part~="maximize"]')?.click();
    await windowElement.updateComplete;

    expect(windowElement.maximized).toBe(true);
    expect(windowElement.maximizedEffective).toBe(true);
    expect(windowElement.hasAttribute('data-maximized')).toBe(true);
    expect(onMaximize).toHaveBeenCalledOnce();
    expect(windowElement.shadowRoot?.querySelector('[part~="restore"]')).not.toBeNull();

    windowElement.shadowRoot?.querySelector<HTMLButtonElement>('[part~="minimize"]')?.click();
    await windowElement.updateComplete;

    expect(windowElement.minimized).toBe(true);
    expect(windowElement.maximizedEffective).toBe(false);
    expect(windowElement.hasAttribute('data-minimized')).toBe(true);
    expect(onMinimize).toHaveBeenCalledOnce();

    windowElement.shadowRoot?.querySelector<HTMLButtonElement>('[part~="restore"]')?.click();
    await windowElement.updateComplete;

    expect(windowElement.minimized).toBe(false);
    expect(windowElement.maximized).toBe(false);
    expect(onRestore).toHaveBeenCalledOnce();
  });

  it('ignores maximize/minimize calls that would not change the state', async () => {
    const windowElement = createWindow();
    await windowElement.updateComplete;
    const onMinimize = vi.fn();
    const onRestore = vi.fn();
    windowElement.addEventListener('lm-minimize', onMinimize);
    windowElement.addEventListener('lm-restore', onRestore);

    windowElement.restore();
    windowElement.minimize();
    windowElement.minimize();
    await windowElement.updateComplete;

    expect(onRestore).not.toHaveBeenCalled();
    expect(onMinimize).toHaveBeenCalledOnce();
  });

  it('is effectively maximized on mobile and hides the maximize control', async () => {
    setViewport('mobile');
    const windowElement = createWindow();
    await windowElement.updateComplete;

    expect(windowElement.maximizedEffective).toBe(true);
    expect(windowElement.hasAttribute('data-maximized')).toBe(true);
    expect(windowElement.shadowRoot?.querySelector('[part~="maximize"]')).toBeNull();

    windowElement.minimize();
    await windowElement.updateComplete;

    expect(windowElement.maximizedEffective).toBe(false);
    expect(windowElement.shadowRoot?.querySelector('[part~="restore"]')).not.toBeNull();

    windowElement.restore();
    await windowElement.updateComplete;

    expect(windowElement.maximizedEffective).toBe(true);
  });

  it('keeps the state independent from the visible controls', async () => {
    const windowElement = createWindow();
    windowElement.maximizable = false;
    windowElement.minimizable = false;
    await windowElement.updateComplete;

    expect(windowElement.shadowRoot?.querySelector('[part~="maximize"]')).toBeNull();
    expect(windowElement.shadowRoot?.querySelector('[part~="minimize"]')).toBeNull();

    windowElement.maximize();
    await windowElement.updateComplete;

    expect(windowElement.maximizedEffective).toBe(true);
  });
});
