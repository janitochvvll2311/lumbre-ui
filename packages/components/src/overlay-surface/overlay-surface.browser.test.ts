import { afterEach, describe, expect, it, vi } from 'vitest';
import './overlay-surface.js';
import type { LmOverlaySurface } from './overlay-surface.js';

function createSurface(): LmOverlaySurface {
  const surface = document.createElement('lm-overlay-surface') as LmOverlaySurface;
  surface.presentation = 'popover';
  surface.innerHTML = '<button>Inside</button>';
  document.body.append(surface);
  return surface;
}

function createAnchor(): HTMLButtonElement {
  const anchor = document.createElement('button');
  anchor.textContent = 'Anchor';
  document.body.append(anchor);
  return anchor;
}

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.overflow = '';
});

describe('lm-overlay-surface', () => {
  it('opens through the API, renders the default slot and emits events', async () => {
    const surface = createSurface();
    const anchor = createAnchor();
    const onOpen = vi.fn();
    const onClose = vi.fn();
    surface.addEventListener('lm-open', onOpen);
    surface.addEventListener('lm-close', onClose);
    await surface.updateComplete;

    surface.show(anchor);
    await surface.updateComplete;

    expect(surface.open).toBe(true);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(surface.shadowRoot?.querySelector('[part="surface"]')).not.toBeNull();
    expect(surface.shadowRoot?.querySelector('slot')).not.toBeNull();

    surface.hide();
    await surface.updateComplete;

    expect(surface.open).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(surface.shadowRoot?.querySelector('[part="surface"]')).toBeNull();
  });

  it('reflects the open property and the resolved presentation', async () => {
    const surface = createSurface();
    await surface.updateComplete;

    surface.open = true;
    await surface.updateComplete;

    expect(surface.hasAttribute('open')).toBe(true);
    expect(surface.dataset.presentation).toBe('popover');
    expect(surface.resolvedPresentation).toBe('popover');

    surface.open = false;
    await surface.updateComplete;
    expect(surface.hasAttribute('open')).toBe(false);
  });

  it('positions a contextual menu from a point anchor', async () => {
    const surface = createSurface();
    await surface.updateComplete;

    surface.show({ x: 120, y: 80 });
    await surface.updateComplete;
    surface.reposition();

    expect(surface.position).toMatchObject({ y: 88, placement: 'bottom' });
    expect(surface.position?.x).toBeGreaterThan(0);
  });

  it('resets open when disconnected', async () => {
    const surface = createSurface();
    const anchor = createAnchor();
    await surface.updateComplete;

    surface.show(anchor);
    await surface.updateComplete;
    expect(surface.open).toBe(true);

    surface.remove();

    expect(surface.open).toBe(false);
  });
});
