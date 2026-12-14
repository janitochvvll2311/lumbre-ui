// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/map';
import '@lumbre-ui/components/select';
import type { LmMap, LmSelect } from '@lumbre-ui/components';
import type { MapAdapter, MapMarker } from '@lumbre-ui/components/map';

const markup = `
    <section class="section" data-page="map">
      <h2>Map</h2>
      <p class="muted">
        Superficie de mapa agnóstica: el elemento aporta controles, atribución y lista accesible de
        marcadores. El motor se asigna con un adapter opt-in; aquí se usa un adapter de
        demostración sin dependencias.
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
        const scale = 2 ** (view.zoom - 5);
        for (const marker of markers) {
          const left = 50 + ((marker.lng - view.center[0]) * 8) / scale;
          const top = 50 - ((marker.lat - view.center[1]) * 8) / scale;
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
  const mapZoom = document.querySelector<LmSelect>('#map-zoom');
  const mapMarkers = document.querySelector<LmSelect>('#map-markers');
  const mapControls = document.querySelector<LmSelect>('#map-controls');
  const mapInteractive = document.querySelector<LmSelect>('#map-interactive');
  const mapStatus = document.querySelector<HTMLElement>('#map-status');
  const mapDemoStatus = document.querySelector<HTMLElement>('#map-demo-status');
  if (!mapDemo) return;

  const ALL_MARKERS: readonly MapMarker[] = [
    { id: 'madrid', lng: -3.7, lat: 40.4, label: 'Madrid' },
    { id: 'sydney', lng: 151.2, lat: -33.9, label: 'Sydney' },
    { id: 'lima', lng: -77.0, lat: -12.0, label: 'Lima' },
    { id: 'barcelona', lng: 2.17, lat: 41.38, label: 'Barcelona' },
  ];

  mapDemo.center = [-3.7, 40.4];
  mapDemo.adapter = demoMapAdapter();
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

  function updateMapDemo(): void {
    if (!mapDemo) return;
    const zoom = Number(mapZoom?.value ?? 5);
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

  for (const select of [mapZoom, mapMarkers, mapControls, mapInteractive]) {
    select?.addEventListener('lm-change', updateMapDemo);
  }
  updateMapDemo();
  if (mapStatus) mapStatus.textContent = 'adapter · demo';
}
