import { afterEach, describe, expect, it, vi } from 'vitest';
import './map.js';
import type { LmMap } from './map.js';
import type { MapAdapter } from './map-types.js';

function createMap(): LmMap {
  const map = document.createElement('lm-map') as LmMap;
  map.label = 'Office map';
  map.center = [-3.7, 40.4];
  map.zoom = 5;
  document.body.append(map);
  return map;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('lm-map', () => {
  it('shows an explanation and marker list without an adapter', async () => {
    const map = createMap();
    map.markers = [{ id: 'madrid', lng: -3.7, lat: 40.4, label: 'Madrid' }];
    await map.updateComplete;

    expect(map.shadowRoot?.querySelector('[part~="message"]')?.textContent).toContain(
      'Assign a map adapter',
    );
    expect(map.shadowRoot?.querySelector('[part~="marker-list"]')?.textContent).toContain('Madrid');
    expect(map.shadowRoot?.querySelector('[part~="zoom-in"]')).not.toBeNull();
  });

  it('zooms within bounds and emits lm-view-change', async () => {
    const map = createMap();
    map.minZoom = 0;
    map.maxZoom = 6;
    await map.updateComplete;
    const onView = vi.fn();
    map.addEventListener('lm-view-change', onView);

    map.shadowRoot?.querySelector<HTMLButtonElement>('[part~="zoom-in"]')?.click();
    await map.updateComplete;
    expect(map.zoom).toBe(6);
    expect(onView).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { view: expect.objectContaining({ zoom: 6 }) } }),
    );

    map.zoomIn();
    expect(map.zoom).toBe(6);
    map.zoomOut();
    await map.updateComplete;
    expect(map.zoom).toBe(5);
  });

  it('mounts an adapter, syncs markers/layers and cleans up', async () => {
    const destroy = vi.fn();
    const setView = vi.fn();
    const setMarkers = vi.fn();
    const setLayers = vi.fn();
    const setInteractive = vi.fn();
    let captured:
      | {
          update(view: { zoom?: number }): void;
          selectMarker(id: string): void;
          fail(message: string): void;
          setAttribution?(text: string): void;
        }
      | undefined;
    const adapter: MapAdapter = {
      id: 'fake',
      mount: async (context) => {
        captured = context;
        return { setView, setMarkers, setLayers, setInteractive, destroy };
      },
    };
    const map = createMap();
    const onReady = vi.fn();
    const onMarker = vi.fn();
    const onView = vi.fn();
    map.addEventListener('lm-ready', onReady);
    map.addEventListener('lm-marker-click', onMarker);
    map.addEventListener('lm-view-change', onView);
    map.adapter = adapter;
    await map.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await map.updateComplete;

    expect(onReady).toHaveBeenCalledOnce();
    expect(setView).toHaveBeenCalled();
    expect(setInteractive).toHaveBeenLastCalledWith(true);

    map.markers = [{ id: 'a', lng: 1, lat: 2, label: 'A' }];
    map.layers = [
      {
        id: 'zones',
        data: {
          type: 'Polygon',
          coordinates: [
            [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 0],
            ],
          ],
        },
        color: '#ff0000',
      },
    ];
    map.interactive = false;
    await map.updateComplete;
    expect(setMarkers).toHaveBeenLastCalledWith([{ id: 'a', lng: 1, lat: 2, label: 'A' }]);
    expect(setLayers).toHaveBeenLastCalledWith([expect.objectContaining({ id: 'zones' })]);
    expect(setInteractive).toHaveBeenLastCalledWith(false);

    captured?.update({ zoom: 7 });
    await map.updateComplete;
    expect(map.zoom).toBe(7);
    expect(onView).toHaveBeenCalled();

    captured?.selectMarker('a');
    expect(onMarker).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { marker: expect.objectContaining({ id: 'a' }) } }),
    );
    captured?.setAttribution?.('© Example');
    await map.updateComplete;
    expect(map.shadowRoot?.querySelector('[part~="attribution"]')?.textContent).toContain(
      '© Example',
    );
    captured?.fail('Engine crashed');
    await map.updateComplete;
    expect(map.shadowRoot?.querySelector('[role="alert"]')?.textContent).toContain(
      'Engine crashed',
    );

    map.remove();
    expect(destroy).toHaveBeenCalled();
  });

  it('reports adapter mount failures', async () => {
    const adapter: MapAdapter = {
      id: 'broken',
      mount: async () => {
        throw new Error('Style failed');
      },
    };
    const map = createMap();
    const onError = vi.fn();
    map.addEventListener('lm-error', onError);
    map.adapter = adapter;
    await map.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await map.updateComplete;

    expect(onError).toHaveBeenCalled();
    expect(map.shadowRoot?.querySelector('[role="alert"]')?.textContent).toContain('Style failed');
    expect(map.loading).toBe(false);
  });

  it('exposes the maplibre adapter descriptor without loading it', async () => {
    const { maplibreMapAdapter } = await import('./maplibre.js');
    const adapter = maplibreMapAdapter();
    expect(adapter.id).toBe('maplibre');
  });
});
