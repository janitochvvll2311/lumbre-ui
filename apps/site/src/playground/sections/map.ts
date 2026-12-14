// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/map';
import '@lumbre-ui/components/select';
import type { LmMap, LmSelect } from '@lumbre-ui/components';
import type { MapAdapter, MapLayer, MapMarker } from '@lumbre-ui/components/map';
import { maplibreMapAdapter } from '@lumbre-ui/components/map/maplibre';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';

const markup = `
    <section class="section" data-page="map">
      <h2>Map</h2>
      <p class="muted">
        Superficie de mapa agnóstica: el elemento aporta controles, atribución y lista accesible de
        marcadores. Por defecto se integra MapLibre GL JS con teselas de OpenStreetMap mediante el
        adapter opt-in; también hay un adapter de demostración sin red.
      </p>
      <lm-map
        id="map-demo"
        label="Office locations"
        zoom="5"
        style="--lm-map-height: 18rem; max-inline-size: 40rem"
      ></lm-map>
      <p id="map-status" class="muted"></p>
    </section>

    <section class="section" data-page="map">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="map-adapter" label="Adapter" value="maplibre">
          <option value="maplibre">MapLibre + OpenStreetMap</option>
          <option value="demo">Demo adapter (no network)</option>
        </lm-select>
        <lm-select id="map-zoom" label="Zoom" value="5">
          <option value="3">3</option>
          <option value="5">5</option>
          <option value="7">7</option>
        </lm-select>
        <lm-select id="map-markers" label="Markers" value="all">
          <option value="all">All offices</option>
          <option value="one">One marker</option>
          <option value="none">No markers</option>
        </lm-select>
        <lm-select id="map-controls" label="Controls" value="yes">
          <option value="yes">Controls on</option>
          <option value="no">Controls off</option>
        </lm-select>
        <lm-select id="map-interactive" label="Interactive" value="yes">
          <option value="yes">Interactive</option>
          <option value="no">Static</option>
        </lm-select>
      </div>
      <p id="map-demo-status" class="muted"></p>
    </section>

`;

interface DemoView {
  center: readonly [number, number];
  zoom: number;
}

function demoMapAdapter(): MapAdapter {
  return {
    id: 'demo',
    mount(context) {
      const doc = context.container.ownerDocument;
      const surface = doc.createElement('div');
      surface.style.cssText =
        'position:absolute;inset:0;background:linear-gradient(180deg,#dbeafe,#f8fafc 60%,#dcfce7);';
      const grid = doc.createElement('div');
      grid.style.cssText =
        'position:absolute;inset:0;background-image:linear-gradient(#94a3b8 1px,transparent 1px),linear-gradient(90deg,#94a3b8 1px,transparent 1px);background-size:2rem 2rem;opacity:.25;';
      const markerLayer = doc.createElement('div');
      markerLayer.style.cssText = 'position:absolute;inset:0;';
      surface.append(grid, markerLayer);
      context.container.append(surface);

      let view: DemoView = { center: context.view.center, zoom: context.view.zoom };
      let markers: readonly MapMarker[] = context.markers;

      const render = (): void => {
        markerLayer.replaceChildren();
        const scale = 0.2 * 2 ** (view.zoom - 5);
        for (const marker of markers) {
          const left = 50 + (marker.lng - view.center[0]) * scale;
          const top = 50 - (marker.lat - view.center[1]) * scale;
          if (left < 0 || left > 100 || top < 0 || top > 100) continue;
          const button = doc.createElement('button');
          button.type = 'button';
          button.setAttribute('aria-label', marker.label ?? marker.id);
          button.textContent = '•';
          button.style.cssText = `position:absolute;left:${left}%;top:${top}%;transform:translate(-50%,-50%);inline-size:1.5rem;block-size:1.5rem;border:2px solid #fff;border-radius:50%;background:var(--lm-color-accent,#4666e0);color:#fff;line-height:1;cursor:pointer`;
          button.addEventListener('click', () => context.selectMarker(marker.id));
          markerLayer.append(button);
        }
      };

      context.setAttribution?.('Demo adapter · no remote tiles');
      render();
      return {
        setView(next) {
          view = { center: next.center, zoom: next.zoom };
          render();
        },
        setMarkers(next) {
          markers = [...next];
          render();
        },
        setLayers() {
          // The playground demo only plots markers.
        },
        destroy() {
          surface.remove();
        },
      };
    },
  };
}

export function render(): string {
  return markup;
}

export function setup(): void {
  const mapDemo = document.querySelector<LmMap>('#map-demo');
  const mapAdapter = document.querySelector<LmSelect>('#map-adapter');
  const mapZoom = document.querySelector<LmSelect>('#map-zoom');
  const mapMarkers = document.querySelector<LmSelect>('#map-markers');
  const mapControls = document.querySelector<LmSelect>('#map-controls');
  const mapInteractive = document.querySelector<LmSelect>('#map-interactive');
  const mapStatus = document.querySelector<HTMLElement>('#map-status');
  const mapDemoStatus = document.querySelector<HTMLElement>('#map-demo-status');
  if (!mapDemo) return;

  const ALL_MARKERS: readonly MapMarker[] = [
    { id: 'madrid', lng: -3.7, lat: 40.4, label: 'Madrid' },
    { id: 'barcelona', lng: 2.17, lat: 41.38, label: 'Barcelona' },
    { id: 'lisboa', lng: -9.14, lat: 38.72, label: 'Lisbon' },
    { id: 'paris', lng: 2.35, lat: 48.86, label: 'Paris' },
  ];
  const IBERIA_LAYER: MapLayer = {
    id: 'iberia',
    data: {
      type: 'Polygon',
      coordinates: [
        [
          [-9.5, 36.8],
          [-9.5, 43.8],
          [3.3, 43.8],
          [3.3, 36.8],
          [-9.5, 36.8],
        ],
      ],
    },
    color: '#4666e0',
    opacity: 0.18,
  };

  mapDemo.center = [-3.7, 40.4];
  mapDemo.zoom = 4;
  mapDemo.layers = [IBERIA_LAYER];
  mapDemo.addEventListener('lm-marker-click', (event) => {
    const detail = (event as CustomEvent<{ marker: MapMarker }>).detail;
    if (mapStatus) mapStatus.textContent = `marker · ${detail.marker.label ?? detail.marker.id}`;
  });
  mapDemo.addEventListener('lm-view-change', (event) => {
    const detail = (
      event as CustomEvent<{ view: { center: readonly [number, number]; zoom: number } }>
    ).detail;
    if (mapStatus) {
      mapStatus.textContent = `view · ${detail.view.center[0].toFixed(1)}, ${detail.view.center[1].toFixed(1)} · zoom ${detail.view.zoom.toFixed(1)}`;
    }
  });

  function applyAdapter(): void {
    if (!mapDemo) return;
    const adapter = mapAdapter?.value === 'demo' ? 'demo' : 'maplibre';
    mapDemo.adapter =
      adapter === 'demo' ? demoMapAdapter() : maplibreMapAdapter({ workerUrl: maplibreWorkerUrl });
    if (mapStatus) {
      mapStatus.textContent =
        adapter === 'demo' ? 'adapter · demo' : 'adapter · maplibre · OpenStreetMap';
    }
  }

  function updateMapDemo(): void {
    if (!mapDemo) return;
    const zoom = Number(mapZoom?.value ?? 4);
    mapDemo.zoom = zoom;
    mapDemo.controls = mapControls?.value !== 'no';
    mapDemo.interactive = mapInteractive?.value !== 'no';
    const markerMode = mapMarkers?.value ?? 'all';
    mapDemo.markers =
      markerMode === 'none'
        ? []
        : markerMode === 'one'
          ? ALL_MARKERS.slice(0, 1).map((marker) => ({ ...marker }))
          : ALL_MARKERS.map((marker) => ({ ...marker }));
    if (mapDemoStatus) {
      mapDemoStatus.textContent = `zoom ${zoom} · ${mapDemo.markers.length} markers · ${
        mapDemo.controls ? 'controls on' : 'controls off'
      } · ${mapDemo.interactive ? 'interactive' : 'static'} · ${mapDemo.attribution}`;
    }
  }

  mapAdapter?.addEventListener('lm-change', applyAdapter);
  for (const select of [mapZoom, mapMarkers, mapControls, mapInteractive]) {
    select?.addEventListener('lm-change', updateMapDemo);
  }
  applyAdapter();
  updateMapDemo();
}
