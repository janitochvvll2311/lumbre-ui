import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './map.js';
import type { LmMap } from './map.js';
import type { MapAdapter } from './map-types.js';

function createMap(): LmMap {
  const map = document.createElement('lm-map') as LmMap;
  map.label = 'Office map';
  map.center = [-3.7, 40.4];
  map.zoom = 5;
  map.markers = [{ id: 'madrid', lng: -3.7, lat: 40.4, label: 'Madrid' }];
  document.body.append(map);
  return map;
}

afterEach(() => {
  resetViewport();
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-map in the browser', () => {
  it('is axe clean in light and dark themes without an adapter', async () => {
    const map = createMap();
    await map.updateComplete;
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await map.updateComplete;
      await expectAxeClean();
    }
  });

  it('mounts a fake adapter and keeps controls accessible', async () => {
    const adapter: MapAdapter = {
      id: 'fake',
      mount: async (context) => {
        const node = context.container.ownerDocument.createElement('div');
        node.style.position = 'absolute';
        node.style.inset = '0';
        node.textContent = 'Map engine';
        context.container.append(node);
        return {
          setView: () => undefined,
          setMarkers: () => undefined,
          setLayers: () => undefined,
          destroy: () => node.remove(),
        };
      },
    };
    const map = createMap();
    map.adapter = adapter;
    await map.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await map.updateComplete;
    await expectAxeClean();

    const zoomIn = map.shadowRoot?.querySelector<HTMLButtonElement>('[part~="zoom-in"]');
    zoomIn?.focus();
    expect(map.shadowRoot?.activeElement).toBe(zoomIn);
    zoomIn?.click();
    await map.updateComplete;
    expect(map.zoom).toBe(6);
  });

  it('does not overflow narrow containers or break RTL', async () => {
    setViewport('mobile');
    document.documentElement.dir = 'rtl';
    const host = document.createElement('div');
    host.style.maxInlineSize = '320px';
    const map = createMap();
    host.append(map);
    document.body.append(host);
    await map.updateComplete;

    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
    expect(map.getBoundingClientRect().width).toBeLessThanOrEqual(320);
  });
});
