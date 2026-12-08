import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './window.js';
import type { LmWindow } from './window.js';

function createWindow(): LmWindow {
  const windowElement = document.createElement('lm-window') as LmWindow;
  windowElement.open = true;
  windowElement.heading = 'Inspector';
  windowElement.x = 20;
  windowElement.y = 20;
  windowElement.width = 200;
  windowElement.height = 120;
  windowElement.minWidth = 100;
  windowElement.minHeight = 80;
  windowElement.innerHTML = '<p>Window body</p>';
  document.body.append(windowElement);
  return windowElement;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-window in the browser', () => {
  it('drags from the header and clamps inside the viewport', async () => {
    const windowElement = createWindow();
    await windowElement.updateComplete;
    const header = windowElement.shadowRoot?.querySelector<HTMLElement>('[part~="header"]');
    if (!header) throw new Error('Missing header');
    const rect = header.getBoundingClientRect();
    const onMove = vi.fn();
    windowElement.addEventListener('lm-move', onMove);

    header.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        clientX: rect.left + 20,
        clientY: rect.top + 10,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: rect.left + 50,
        clientY: rect.top + 40,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(windowElement.x).toBe(50);
    expect(windowElement.y).toBe(50);
    expect(windowElement.width).toBe(200);
    expect(windowElement.height).toBe(120);
    expect((onMove.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ x: 50, y: 50 });
  });

  it('resizes from a corner handle', async () => {
    const windowElement = createWindow();
    await windowElement.updateComplete;
    const handle = windowElement.shadowRoot?.querySelector<HTMLElement>('[part~="resize-se"]');
    if (!handle) throw new Error('Missing resize handle');
    const rect = handle.getBoundingClientRect();
    const onResize = vi.fn();
    windowElement.addEventListener('lm-resize', onResize);

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        clientX: rect.left + 2,
        clientY: rect.top + 2,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: rect.left + 32,
        clientY: rect.top + 22,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(windowElement.width).toBe(230);
    expect(windowElement.height).toBe(140);
    expect((onResize.mock.lastCall?.[0] as CustomEvent).detail).toMatchObject({
      width: 230,
      height: 140,
    });
  });

  it('has no axe violations', async () => {
    const windowElement = createWindow();
    await windowElement.updateComplete;
    await expectAxeClean();
  });
});
