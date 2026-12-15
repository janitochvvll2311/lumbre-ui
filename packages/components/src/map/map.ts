import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { mapStyles } from './map.styles.js';
import type {
  MapAdapter,
  MapAdapterSession,
  MapErrorDetail,
  MapLayer,
  MapMarker,
  MapMarkerClickDetail,
  MapView,
  MapViewChangeDetail,
} from './map-types.js';

/**
 * An engine-agnostic map surface with markers, layers and zoom controls.
 *
 * The element owns the accessible frame, attribution and zoom controls. The
 * map engine is an opt-in adapter assigned to the instance, for example
 * `maplibreMapAdapter()` from `@lumbre-ui/components/map/maplibre`. Without an
 * adapter the element explains the missing engine instead of showing a blank
 * box. Geocoding helpers live in `@lumbre-ui/components/map/geocoding`.
 *
 * @summary Accessible map surface with pluggable engines and markers.
 *
 * @customElement lm-map
 *
 * @part base - The map wrapper.
 * @part canvas - Host element for the map engine.
 * @part controls - Zoom controls.
 * @part zoom-in - Zoom in button.
 * @part zoom-out - Zoom out button.
 * @part attribution - Attribution text.
 * @part message - Empty, unsupported or error message.
 * @part marker-list - Visually hidden marker list for assistive technology.
 *
 * @cssprop --lm-map-height - Minimum block size of the map.
 * @cssprop --lm-map-bg - Background behind the map.
 * @cssprop --lm-map-fg - Text color.
 * @cssprop --lm-map-border - Border color.
 * @cssprop --lm-map-radius - Corner radius.
 * @cssprop --lm-map-accent - Focus and control accent color.
 * @cssprop --lm-map-marker-color - Marker color consumed by adapters.
 * @cssprop --lm-map-font - Font family.
 *
 * @fires lm-ready - Emitted after the adapter finishes mounting.
 * @fires lm-view-change - Emitted when the viewport changes.
 * @fires lm-marker-click - Emitted when a marker is activated.
 * @fires lm-error - Emitted on adapter errors. Detail: `{ message }`.
 */
export class LmMap extends LumbreElement {
  static styles = mapStyles;

  static properties = {
    center: { attribute: false },
    zoom: { type: Number },
    minZoom: { attribute: 'min-zoom', type: Number },
    maxZoom: { attribute: 'max-zoom', type: Number },
    bearing: { type: Number },
    pitch: { type: Number },
    markers: { attribute: false },
    layers: { attribute: false },
    label: { type: String },
    attribution: { type: String },
    controls: { type: Boolean, reflect: true },
    interactive: { type: Boolean, reflect: true },
    adapter: { attribute: false },
    loading: { type: Boolean, reflect: true },
    errorMessage: { state: true },
  };

  /** Map center as `[longitude, latitude]`. */
  declare center: MapView['center'];
  /** Zoom level in the web-mercator scale. */
  declare zoom: number;
  /** Minimum allowed zoom. */
  declare minZoom: number;
  /** Maximum allowed zoom. */
  declare maxZoom: number;
  /** Rotation in degrees. */
  declare bearing: number;
  /** Tilt in degrees. */
  declare pitch: number;
  /** Markers plotted over the map. */
  declare markers: readonly MapMarker[];
  /** GeoJSON overlay layers. */
  declare layers: readonly MapLayer[];
  /** Accessible name of the map. */
  declare label: string;
  /** Attribution text shown in the corner. */
  declare attribution: string;
  /** Shows the zoom controls. */
  declare controls: boolean;
  /** Allows panning and zooming gestures. */
  declare interactive: boolean;
  /** Opt-in map adapter, for example `maplibreMapAdapter()`. */
  declare adapter?: MapAdapter;
  /** True while an adapter mounts. */
  declare loading: boolean;

  private errorMessage = '';
  private session?: MapAdapterSession;
  private mountToken = 0;

  constructor() {
    super();
    this.center = [0, 0];
    this.zoom = 1;
    this.minZoom = 0;
    this.maxZoom = 22;
    this.bearing = 0;
    this.pitch = 0;
    this.markers = [];
    this.layers = [];
    this.label = '';
    this.attribution = '';
    this.controls = true;
    this.interactive = true;
    this.loading = false;
    enableLocaleUpdates(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated && this.adapter && !this.session) {
      void this.updateComplete.then(() => {
        if (this.isConnected && this.adapter && !this.session) void this.mountAdapter();
      });
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.destroySession();
  }

  /** Returns the current viewport, including its bounds. */
  getView(): MapView {
    return this.currentView();
  }

  /** Zooms in by one level, clamped to `maxZoom`. */
  zoomIn(): void {
    this.applyView({ zoom: this.currentView().zoom + 1 });
  }

  /** Zooms out by one level, clamped to `minZoom`. */
  zoomOut(): void {
    this.applyView({ zoom: this.currentView().zoom - 1 });
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.has('adapter')) {
      void this.mountAdapter();
      return;
    }
    if (
      changed.has('center') ||
      changed.has('zoom') ||
      changed.has('minZoom') ||
      changed.has('maxZoom') ||
      changed.has('bearing') ||
      changed.has('pitch')
    ) {
      this.session?.setView(this.currentView());
    }
    if (changed.has('markers')) this.session?.setMarkers(this.markers);
    if (changed.has('layers')) this.session?.setLayers(this.layers);
    if (changed.has('interactive')) this.session?.setInteractive?.(this.interactive);
  }

  private zoomBounds(): { minZoom: number; maxZoom: number } {
    const min = Number.isFinite(this.minZoom) ? this.minZoom : 0;
    const max = Number.isFinite(this.maxZoom) ? this.maxZoom : 22;
    return min <= max ? { minZoom: min, maxZoom: max } : { minZoom: max, maxZoom: min };
  }

  private currentView(): MapView {
    const { minZoom, maxZoom } = this.zoomBounds();
    const zoom = Number.isFinite(this.zoom)
      ? Math.min(maxZoom, Math.max(minZoom, this.zoom))
      : minZoom;
    return {
      center: this.center,
      zoom,
      bearing: this.bearing,
      pitch: this.pitch,
      minZoom,
      maxZoom,
    };
  }

  private sameView(next: MapView, other: MapView): boolean {
    return (
      next.center[0] === other.center[0] &&
      next.center[1] === other.center[1] &&
      next.zoom === other.zoom &&
      next.bearing === other.bearing &&
      next.pitch === other.pitch
    );
  }

  private applyView(partial: Partial<MapView>): void {
    const before = this.currentView();
    const { minZoom, maxZoom } = this.zoomBounds();
    const center = partial.center
      ? ([Number(partial.center[0]), Number(partial.center[1])] as const)
      : this.center;
    const zoom =
      typeof partial.zoom === 'number' && Number.isFinite(partial.zoom)
        ? partial.zoom
        : before.zoom;
    const bearing =
      typeof partial.bearing === 'number' && Number.isFinite(partial.bearing)
        ? partial.bearing
        : this.bearing;
    const pitch =
      typeof partial.pitch === 'number' && Number.isFinite(partial.pitch)
        ? partial.pitch
        : this.pitch;
    const next: MapView = {
      center: [
        Number.isFinite(center[0]) ? center[0] : 0,
        Number.isFinite(center[1]) ? center[1] : 0,
      ],
      zoom: Math.min(maxZoom, Math.max(minZoom, zoom)),
      bearing,
      pitch,
    };
    if (this.sameView({ ...next, minZoom, maxZoom }, before)) return;
    this.center = next.center;
    this.zoom = next.zoom ?? minZoom;
    this.bearing = next.bearing ?? 0;
    this.pitch = next.pitch ?? 0;
    this.session?.setView(this.currentView());
    this.dispatchEvent(
      new CustomEvent<MapViewChangeDetail>('lm-view-change', {
        detail: {
          view: {
            center: this.center,
            zoom: this.zoom,
            bearing: this.bearing,
            pitch: this.pitch,
          },
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private setError(message: string): void {
    if (this.errorMessage === message) return;
    this.errorMessage = message;
    this.dispatchEvent(
      new CustomEvent<MapErrorDetail>('lm-error', {
        detail: { message },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private destroySession(): void {
    this.mountToken += 1;
    try {
      this.session?.destroy();
    } catch {
      // Adapter teardown is best-effort so a failed engine never leaks listeners.
    }
    this.session = undefined;
  }

  private async mountAdapter(): Promise<void> {
    const adapter = this.adapter;
    this.errorMessage = '';
    this.destroySession();
    if (!adapter) {
      this.loading = false;
      return;
    }
    const container = this.renderRoot.querySelector<HTMLElement>('[part="canvas"]');
    if (!container) return;
    const token = this.mountToken;
    this.loading = true;
    try {
      const session = await adapter.mount({
        container,
        view: this.currentView(),
        markers: this.markers,
        layers: this.layers,
        interactive: this.interactive,
        update: (view) => this.applyView(view),
        selectMarker: (id) => {
          const marker = this.markers.find((entry) => entry.id === id);
          if (marker) this.dispatchMarker(marker);
        },
        setAttribution: (text) => {
          if (typeof text === 'string') this.attribution = text;
        },
        clearError: () => {
          this.errorMessage = '';
        },
        fail: (message) => this.setError(message),
      });
      if (token !== this.mountToken) {
        session.destroy();
        return;
      }
      this.session = session;
      session.setView(this.currentView());
      session.setMarkers(this.markers);
      session.setLayers(this.layers);
      session.setInteractive?.(this.interactive);
      this.loading = false;
      this.dispatchEvent(new CustomEvent('lm-ready', { bubbles: true, composed: true }));
    } catch (error) {
      if (token !== this.mountToken) return;
      this.loading = false;
      const message =
        error instanceof Error && error.message
          ? error.message
          : msg('Map engine failed to load.', { id: 'map.error' });
      this.setError(message);
    }
  }

  private dispatchMarker(marker: MapMarker): void {
    this.dispatchEvent(
      new CustomEvent<MapMarkerClickDetail>('lm-marker-click', {
        detail: { marker },
        bubbles: true,
        composed: true,
      }),
    );
  }

  protected render() {
    const name = this.label || msg('Map', { id: 'map.label' });
    const { minZoom, maxZoom } = this.zoomBounds();
    const { zoom } = this.currentView();
    return html`<div
      part="base"
      class="base"
      role="region"
      aria-label=${name}
      aria-busy=${this.loading ? 'true' : 'false'}
    >
      <div part="canvas" class="canvas"></div>
      ${
        this.controls
          ? html`<div part="controls" class="controls">
              <button
                part="zoom-in"
                class="control"
                type="button"
                aria-label=${msg('Zoom in', { id: 'map.zoomIn' })}
                ?disabled=${zoom >= maxZoom}
                @click=${() => this.zoomIn()}
              >
                <span aria-hidden="true">+</span>
              </button>
              <button
                part="zoom-out"
                class="control"
                type="button"
                aria-label=${msg('Zoom out', { id: 'map.zoomOut' })}
                ?disabled=${zoom <= minZoom}
                @click=${() => this.zoomOut()}
              >
                <span aria-hidden="true">−</span>
              </button>
            </div>`
          : nothing
      }
      ${
        this.attribution
          ? html`<p part="attribution" class="attribution">${this.attribution}</p>`
          : nothing
      }
      ${
        this.errorMessage
          ? html`<p part="message" class="message" role="alert">${this.errorMessage}</p>`
          : !this.adapter
            ? html`<p part="message" class="message">
                ${msg('Assign a map adapter to display the map.', { id: 'map.unsupported' })}
              </p>`
            : nothing
      }
      ${
        this.markers.length > 0
          ? html`<ul part="marker-list" class="marker-list">
              ${this.markers.map((marker) => html`<li>${marker.label ?? marker.id}</li>`)}
            </ul>`
          : nothing
      }
    </div>`;
  }
}

defineElement('lm-map', LmMap);

declare global {
  interface HTMLElementTagNameMap {
    'lm-map': LmMap;
  }
}
