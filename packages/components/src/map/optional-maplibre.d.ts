declare module 'maplibre-gl' {
  export interface MapOptions {
    container: HTMLElement;
    style: string | Record<string, unknown>;
    center?: [number, number];
    zoom?: number;
    minZoom?: number;
    maxZoom?: number;
    bearing?: number;
    pitch?: number;
    attributionControl?: boolean;
    interactive?: boolean;
  }

  export interface MapMouseEventLike {
    lngLat?: { lng: number; lat: number };
  }

  export interface MapErrorEventLike {
    error?: { message?: string };
  }

  export interface Map {
    on(event: string, listener: (event?: unknown) => void): void;
    off(event: string, listener: (event?: unknown) => void): void;
    jumpTo(options: {
      center?: [number, number];
      zoom?: number;
      bearing?: number;
      pitch?: number;
    }): void;
    setMinZoom(zoom: number): void;
    setMaxZoom(zoom: number): void;
    getCenter(): { lng: number; lat: number };
    getZoom(): number;
    getBearing(): number;
    getPitch(): number;
    addSource(id: string, source: Record<string, unknown>): void;
    addLayer(layer: Record<string, unknown>): void;
    removeLayer(id: string): void;
    removeSource(id: string): void;
    getSource(id: string): unknown;
    getLayer(id: string): unknown;
    remove(): void;
    resize?(): void;
    dragPan: { enable(): void; disable(): void };
    scrollZoom: { enable(): void; disable(): void };
    boxZoom: { enable(): void; disable(): void };
    dragRotate: { enable(): void; disable(): void };
    keyboard: { enable(): void; disable(): void };
    doubleClickZoom: { enable(): void; disable(): void };
    touchZoomRotate: { enable(): void; disable(): void };
  }

  export interface MarkerOptions {
    element?: HTMLElement;
    anchor?: string;
  }

  export interface Marker {
    setLngLat(lngLat: [number, number]): Marker;
    addTo(map: Map): Marker;
    remove(): void;
    getElement(): HTMLElement;
  }

  export function setWorkerUrl(value: string): void;
  export function getWorkerUrl(): string;
  export const Map: new (options: MapOptions) => Map;
  export const Marker: new (options?: MarkerOptions) => Marker;

  const maplibregl: {
    Map: typeof Map;
    Marker: typeof Marker;
  };
  export default maplibregl;
}
