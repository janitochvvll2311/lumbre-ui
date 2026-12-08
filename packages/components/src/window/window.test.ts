import { afterEach, describe, expect, it, vi } from 'vitest';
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
});
