/** A `[longitude, latitude]` pair in degrees. */
export type MapCoordinate = readonly [number, number];

/** Current map viewport. */
export interface MapView {
  /** Map center as `[longitude, latitude]`. */
  center: MapCoordinate;
  /** Zoom level in the web-mercator scale. */
  zoom: number;
  /** Rotation in degrees. */
  bearing?: number;
  /** Tilt in degrees. */
  pitch?: number;
  /** Minimum allowed zoom. */
  minZoom?: number;
  /** Maximum allowed zoom. */
  maxZoom?: number;
}

/** One marker plotted over the map. */
export interface MapMarker {
  /** Stable identifier. */
  id: string;
  /** Longitude in degrees. */
  lng: number;
  /** Latitude in degrees. */
  lat: number;
  /** Accessible label of the marker. */
  label?: string;
  /** Optional application payload. */
  data?: unknown;
}

/** A GeoJSON-like object accepted by map adapters. */
export interface MapGeoJson {
  type: string;
  [key: string]: unknown;
}

/** One GeoJSON overlay layer. */
export interface MapLayer {
  /** Stable layer identifier. */
  id: string;
  /** GeoJSON FeatureCollection, Feature or geometry. */
  data: MapGeoJson;
  /** Rendering hint; `auto` inspects the geometry types. */
  kind?: 'auto' | 'fill' | 'line' | 'circle';
  /** CSS color used for the layer. */
  color?: string;
  /** Layer opacity between 0 and 1. */
  opacity?: number;
  /** Hides the layer when false. */
  visible?: boolean;
}

/** Context handed to a map adapter on mount. */
export interface MapAdapterContext {
  /** Host element inside the component shadow root. */
  container: HTMLElement;
  /** Initial viewport. */
  view: MapView;
  /** Initial markers. */
  markers: readonly MapMarker[];
  /** Initial overlay layers. */
  layers: readonly MapLayer[];
  /** Whether user gestures and controls may change the view. */
  interactive: boolean;
  /** Reports a viewport change back to the element. */
  update(view: Partial<MapView>): void;
  /** Reports a marker activation. */
  selectMarker(id: string): void;
  /** Updates the visible attribution text. */
  setAttribution?(text: string): void;
  /** Clears a previous recoverable adapter error. */
  clearError?(): void;
  /** Reports a fatal adapter error. */
  fail(message: string): void;
}

/** Mounted map adapter session. */
export interface MapAdapterSession {
  /** Applies the latest viewport. */
  setView(view: MapView): void;
  /** Replaces the plotted markers. */
  setMarkers(markers: readonly MapMarker[]): void;
  /** Replaces the overlay layers. */
  setLayers(layers: readonly MapLayer[]): void;
  /** Enables or disables user interaction. */
  setInteractive?(interactive: boolean): void;
  /** Releases the map and listeners. */
  destroy(): void;
}

/** Opt-in map engine. Importing a module never registers it. */
export interface MapAdapter {
  /** Stable adapter id, for example `maplibre`. */
  id: string;
  /** Mounts the engine inside the element. */
  mount(context: MapAdapterContext): MapAdapterSession | Promise<MapAdapterSession>;
}

export interface MapViewChangeDetail {
  view: Required<Pick<MapView, 'center' | 'zoom' | 'bearing' | 'pitch'>>;
}

export interface MapMarkerClickDetail {
  marker: MapMarker;
}

export interface MapErrorDetail {
  message: string;
}
