import { msg } from '@lumbre-ui/core/i18n';
import type { MapAdapter, MapAdapterSession, MapLayer, MapMarker, MapView } from './map-types.js';
import { createMapMarkerElement } from './map-marker.js';

/** Options of {@link maplibreMapAdapter}. */
export interface MapLibreAdapterOptions {
  /** MapLibre style URL or style object. Defaults to a minimal OSM raster style. */
  style?: string | Record<string, unknown>;
  /** Attribution text for the map; defaults to the OSM attribution for the built-in style. */
  attribution?: string;
  /** Marker color; defaults to `--lm-map-marker-color` or the accent token. */
  markerColor?: string;
  /** Explicit MapLibre worker script URL; required when a bundler rewrites `maplibre-gl`. */
  workerUrl?: string;
}

const MAP_STYLES = `
.maplibregl-map { position: absolute; inset: 0; overflow: hidden; }
.maplibregl-canvas-container { position: absolute; inset: 0; overflow: hidden; }
.maplibregl-canvas { position: absolute; left: 0; top: 0; outline: none; }
.maplibregl-canvas-container.maplibregl-interactive,
.maplibregl-canvas-container.maplibregl-touch-zoom-rotate,
.maplibregl-canvas-container.maplibregl-touch-drag-pan { touch-action: none; }
.maplibregl-marker { position: absolute; top: 0; left: 0; will-change: transform; }
`;

type StyleRoot = Document | ShadowRoot;
const styleRoots = new WeakMap<StyleRoot, { style: HTMLStyleElement; count: number }>();

function retainStyles(root: StyleRoot): void {
  const existing = styleRoots.get(root);
  if (existing) {
    existing.count += 1;
    return;
  }
  const document = root.nodeType === 9 ? (root as Document) : (root as ShadowRoot).ownerDocument;
  const style = document.createElement('style');
  style.dataset.lmMaplibre = '';
  style.textContent = MAP_STYLES;
  if (root.nodeType === 9) document.head.append(style);
  else (root as ShadowRoot).append(style);
  styleRoots.set(root, { style, count: 1 });
}

function releaseStyles(root: StyleRoot): void {
  const entry = styleRoots.get(root);
  if (!entry) return;
  entry.count -= 1;
  if (entry.count > 0) return;
  entry.style.remove();
  styleRoots.delete(root);
}

const OSM_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© OpenStreetMap contributors',
    },
  },
  // No layer zoom limits: the source overzooms z19 tiles, so the basemap
  // remains visible across the map's full minZoom/maxZoom range.
  layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
};

const MIN_MAPLIBRE_ZOOM = -2;
const MAX_MAPLIBRE_ZOOM = 24;

function zoomBounds(view: MapView): { minZoom: number; maxZoom: number } {
  const rawMin = Number.isFinite(view.minZoom) ? (view.minZoom as number) : 0;
  const rawMax = Number.isFinite(view.maxZoom) ? (view.maxZoom as number) : 22;
  const low = Math.min(rawMin, rawMax);
  const high = Math.max(rawMin, rawMax);
  const minZoom = Math.max(MIN_MAPLIBRE_ZOOM, Math.min(MAX_MAPLIBRE_ZOOM, low));
  const maxZoom = Math.min(MAX_MAPLIBRE_ZOOM, Math.max(minZoom, high));
  return { minZoom, maxZoom };
}
const OSM_ATTRIBUTION = '© OpenStreetMap contributors';

interface GeometryLike {
  type?: string;
  geometry?: GeometryLike;
  features?: GeometryLike[];
  geometries?: GeometryLike[];
}

function geometryKinds(data: unknown): Set<'fill' | 'line' | 'circle'> {
  const kinds = new Set<'fill' | 'line' | 'circle'>();
  const visit = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    const item = value as GeometryLike;
    if (item.type === 'FeatureCollection') {
      item.features?.forEach(visit);
      return;
    }
    if (item.type === 'Feature') {
      visit(item.geometry);
      return;
    }
    if (item.type === 'GeometryCollection') {
      item.geometries?.forEach(visit);
      return;
    }
    if (item.type === 'Polygon' || item.type === 'MultiPolygon') kinds.add('fill');
    else if (item.type === 'LineString' || item.type === 'MultiLineString') kinds.add('line');
    else if (item.type === 'Point' || item.type === 'MultiPoint') kinds.add('circle');
  };
  visit(data);
  if (kinds.has('fill')) kinds.add('line');
  return kinds;
}

/**
 * Opt-in MapLibre GL JS adapter.
 *
 * `maplibre-gl` is an optional peer: apps that never import this subpath do not
 * pay for it. Remember to import `maplibre-gl/dist/maplibre-gl.css` in the
 * application so MapLibre's own controls and canvas layout are styled.
 *
 * @example
 * ```ts
 * import 'maplibre-gl/dist/maplibre-gl.css';
 * import { maplibreMapAdapter } from '@lumbre-ui/components/map/maplibre';
 *
 * map.adapter = maplibreMapAdapter({ style: 'https://example.com/style.json' });
 * ```
 */
export function maplibreMapAdapter(options: MapLibreAdapterOptions = {}): MapAdapter {
  return {
    id: 'maplibre',
    async mount(context): Promise<MapAdapterSession> {
      let module: typeof import('maplibre-gl');
      try {
        module = await import('maplibre-gl');
      } catch {
        throw new Error(
          msg('Install maplibre-gl to use the MapLibre adapter.', {
            id: 'map.maplibre.missing',
          }),
        );
      }
      if (options.workerUrl && typeof module.setWorkerUrl === 'function') {
        module.setWorkerUrl(options.workerUrl);
      }
      const maplibregl = module.default ?? module;
      const MapCtor = maplibregl.Map;
      const MarkerCtor = maplibregl.Marker;
      const view = context.view;
      const initialBounds = zoomBounds(view);
      let { minZoom, maxZoom } = initialBounds;
      const defaultStyle = options.style === undefined;
      const map = new MapCtor({
        container: context.container,
        style: options.style ?? OSM_STYLE,
        center: [view.center[0], view.center[1]],
        zoom: Math.min(maxZoom, Math.max(minZoom, view.zoom)),
        minZoom,
        maxZoom,
        bearing: view.bearing ?? 0,
        pitch: view.pitch ?? 0,
        attributionControl: false,
        interactive: context.interactive,
      });
      const styleRoot = context.container.getRootNode() as StyleRoot;
      retainStyles(styleRoot);
      if (options.attribution) context.setAttribution?.(options.attribution);
      else if (defaultStyle) context.setAttribution?.(OSM_ATTRIBUTION);
      const observer =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => map.resize?.())
          : undefined;
      observer?.observe(context.container);

      let loaded = false;
      let markers = [...context.markers];
      let layers = [...context.layers];
      const markerInstances = new Map<string, InstanceType<typeof MarkerCtor>>();
      const layerIds: string[] = [];
      const sourceIds: string[] = [];
      const sourceId = (id: string): string => `lm-map-source-${id}`;
      const layerId = (id: string, kind: string): string => `lm-map-layer-${id}-${kind}`;
      const color =
        options.markerColor ?? 'var(--lm-map-marker-color, var(--lm-color-accent, #4666e0))';

      const syncMarkers = (): void => {
        if (!loaded) return;
        for (const instance of markerInstances.values()) instance.remove();
        markerInstances.clear();
        for (const marker of markers) {
          if (!Number.isFinite(marker.lng) || !Number.isFinite(marker.lat)) continue;
          const element = createMapMarkerElement(
            context.container.ownerDocument,
            marker,
            color,
            (id) => context.selectMarker(id),
          );
          const instance = new MarkerCtor({ element, anchor: 'bottom' })
            .setLngLat([marker.lng, marker.lat])
            .addTo(map);
          markerInstances.set(marker.id, instance);
        }
      };

      const removeLayers = (): void => {
        for (const id of layerIds.splice(0).reverse()) {
          try {
            map.removeLayer(id);
          } catch {
            // The style may have been replaced while the adapter was mounted.
          }
        }
        for (const id of sourceIds.splice(0).reverse()) {
          try {
            map.removeSource(id);
          } catch {
            // Removing an absent source is a no-op.
          }
        }
      };

      const syncLayers = (): void => {
        if (!loaded) return;
        removeLayers();
        for (const layer of layers) {
          if (layer.visible === false) continue;
          const source = sourceId(layer.id);
          const fillColor = layer.color ?? '#4666e0';
          map.addSource(source, { type: 'geojson', data: layer.data });
          sourceIds.push(source);
          const wanted =
            layer.kind && layer.kind !== 'auto'
              ? new Set<'fill' | 'line' | 'circle'>([layer.kind])
              : geometryKinds(layer.data);
          if (wanted.has('fill')) {
            const id = layerId(layer.id, 'fill');
            map.addLayer({
              id,
              type: 'fill',
              source,
              paint: { 'fill-color': fillColor, 'fill-opacity': layer.opacity ?? 0.35 },
            });
            layerIds.push(id);
          }
          if (wanted.has('line')) {
            const id = layerId(layer.id, 'line');
            map.addLayer({
              id,
              type: 'line',
              source,
              paint: {
                'line-color': fillColor,
                'line-width': 2,
                'line-opacity': layer.opacity ?? 1,
              },
            });
            layerIds.push(id);
          }
          if (wanted.has('circle')) {
            const id = layerId(layer.id, 'circle');
            map.addLayer({
              id,
              type: 'circle',
              source,
              paint: {
                'circle-color': fillColor,
                'circle-radius': 5,
                'circle-opacity': layer.opacity ?? 1,
              },
            });
            layerIds.push(id);
          }
        }
      };

      map.on('load', () => {
        loaded = true;
        context.clearError?.();
        syncLayers();
        syncMarkers();
      });
      map.on('error', (event) => {
        const detail = event as { error?: { message?: string } } | undefined;
        if (!loaded && detail?.error?.message) context.fail(detail.error.message);
      });
      map.on('moveend', () => {
        const center = map.getCenter();
        context.update({
          center: [center.lng, center.lat],
          zoom: map.getZoom(),
          bearing: map.getBearing(),
          pitch: map.getPitch(),
        });
      });

      const applyInteractive = (interactive: boolean): void => {
        const handlers = [
          map.dragPan,
          map.scrollZoom,
          map.boxZoom,
          map.dragRotate,
          map.keyboard,
          map.doubleClickZoom,
          map.touchZoomRotate,
        ];
        for (const handler of handlers) {
          if (interactive) handler.enable();
          else handler.disable();
        }
      };
      if (!context.interactive) applyInteractive(false);

      return {
        setView(next: MapView): void {
          const bounds = zoomBounds(next);
          if (bounds.minZoom !== minZoom || bounds.maxZoom !== maxZoom) {
            // MapLibre validates each bound against the current opposite bound.
            if (bounds.minZoom > maxZoom) {
              map.setMaxZoom(bounds.maxZoom);
              map.setMinZoom(bounds.minZoom);
            } else if (bounds.maxZoom < minZoom) {
              map.setMinZoom(bounds.minZoom);
              map.setMaxZoom(bounds.maxZoom);
            } else {
              if (bounds.minZoom !== minZoom) map.setMinZoom(bounds.minZoom);
              if (bounds.maxZoom !== maxZoom) map.setMaxZoom(bounds.maxZoom);
            }
            minZoom = bounds.minZoom;
            maxZoom = bounds.maxZoom;
          }
          const zoom = Math.min(maxZoom, Math.max(minZoom, next.zoom));
          const center = map.getCenter();
          const same =
            center.lng === next.center[0] &&
            center.lat === next.center[1] &&
            map.getZoom() === zoom &&
            map.getBearing() === (next.bearing ?? 0) &&
            map.getPitch() === (next.pitch ?? 0);
          if (same) return;
          map.jumpTo({
            center: [next.center[0], next.center[1]],
            zoom,
            bearing: next.bearing ?? 0,
            pitch: next.pitch ?? 0,
          });
        },
        setMarkers(next: readonly MapMarker[]): void {
          markers = [...next];
          syncMarkers();
        },
        setLayers(next: readonly MapLayer[]): void {
          layers = [...next];
          if (!loaded) return;
          removeLayers();
          syncLayers();
        },
        setInteractive(interactive: boolean): void {
          applyInteractive(interactive);
        },
        destroy(): void {
          observer?.disconnect();
          for (const instance of markerInstances.values()) instance.remove();
          markerInstances.clear();
          removeLayers();
          map.remove();
          context.container.replaceChildren();
          releaseStyles(styleRoot);
        },
      };
    },
  };
}
