# Map

Status: **experimental**.

`<lm-map>` is an engine-agnostic map surface with markers, overlay layers,
zoom controls and attribution. MapLibre GL JS is supported through an opt-in
adapter in `@lumbre-ui/components/map/maplibre`; the element itself never
imports or ships the engine. Geocoding helpers live in
`@lumbre-ui/components/map/geocoding`.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '@lumbre-ui/components/map';
```

## Examples

Basic map without an engine:

```html
<lm-map
  label="Office locations"
  .center=${[-3.7, 40.4]}
  zoom="5"
  .markers=${[{ id: 'madrid', lng: -3.7, lat: 40.4, label: 'Madrid' }]}
></lm-map>
```

With MapLibre:

```ts
import '@lumbre-ui/components/map';
import { maplibreMapAdapter } from '@lumbre-ui/components/map/maplibre';

const map = document.querySelector('lm-map');
map.adapter = maplibreMapAdapter({ style: 'https://example.com/style.json' });
// With Vite, expose the worker explicitly so the bundler keeps it:
// import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
// map.adapter = maplibreMapAdapter({ style: '...', workerUrl });
```

`maplibre-gl` is an optional peer. Without a style the adapter uses a minimal
OpenStreetMap raster style and reports its attribution; production apps should
provide their own style and attribution. The built-in layer overzooms its z19
source tiles so it remains visible across the full `min-zoom`/`max-zoom`
range, and zoom boundary changes are forwarded to the active adapter. The adapter injects the minimal
MapLibre layout styles needed inside the element shadow root and resizes the
map with a `ResizeObserver`, so no global map CSS import is required. The
playground Map page mounts this adapter against OpenStreetMap with markers and
a GeoJSON layer.

Overlay layers use GeoJSON-like data:

```ts
map.layers = [
  {
    id: 'service-area',
    data: {
      type: 'Polygon',
      coordinates: [
        [
          [-3.8, 40.3],
          [-3.6, 40.3],
          [-3.6, 40.5],
          [-3.8, 40.3],
        ],
      ],
    },
    color: '#4666e0',
    opacity: 0.3,
  },
];
```

## Geocoding utilities

```ts
import {
  createNominatimGeocoder,
  geocode,
  reverseGeocode,
} from '@lumbre-ui/components/map/geocoding';

const results = await geocode('Madrid', { language: 'es', limit: 3 });
const place = await reverseGeocode(40.4168, -3.7038);

const provider = createNominatimGeocoder({
  endpoint: 'https://nominatim.example.com',
  headers: { 'User-Agent': 'my-app' },
});
const matches = await provider.search({
  q: 'Plaza Mayor',
  countryCodes: ['ES'],
  bbox: [-10, 35, 5, 45],
});
```

The default endpoint is the public Nominatim service. Point `endpoint` at your
own instance or provider for production use and follow its usage policy. The
utilities accept an injected `fetch` and `AbortSignal` for tests and
cancellation.

## API

| Attribute     | Property      | Type                      | Default  | Description                          |
| ------------- | ------------- | ------------------------- | -------- | ------------------------------------ |
| —             | `center`      | `[longitude, latitude]`   | `[0, 0]` | Map center                           |
| `zoom`        | `zoom`        | `number`                  | `1`      | Zoom level                           |
| `min-zoom`    | `minZoom`     | `number`                  | `0`      | Minimum zoom                         |
| `max-zoom`    | `maxZoom`     | `number`                  | `22`     | Maximum zoom                         |
| `bearing`     | `bearing`     | `number`                  | `0`      | Rotation in degrees                  |
| `pitch`       | `pitch`       | `number`                  | `0`      | Tilt in degrees                      |
| —             | `markers`     | `readonly MapMarker[]`    | `[]`     | Markers plotted over the map         |
| —             | `layers`      | `readonly MapLayer[]`     | `[]`     | GeoJSON overlay layers               |
| `label`       | `label`       | `string`                  | `""`     | Accessible name                      |
| `attribution` | `attribution` | `string`                  | `""`     | Attribution text                     |
| `controls`    | `controls`    | `boolean`                 | `true`   | Shows zoom controls                  |
| `interactive` | `interactive` | `boolean`                 | `true`   | Enables gestures through the adapter |
| —             | `adapter`     | `MapAdapter \| undefined` | —        | Opt-in map engine                    |

Methods: `getView()`, `zoomIn()`, `zoomOut()`.

Parts: `base`, `canvas`, `controls`, `zoom-in`, `zoom-out`, `attribution`,
`message`, `marker-list`.

Mobile uses container queries for attribution, 44px zoom controls and
touch gesture passthrough; `--lm-map-height` defaults to `clamp(14rem, 55vh, 26rem)`.

CSS custom properties: `--lm-map-height`, `--lm-map-bg`, `--lm-map-fg`,
`--lm-map-border`, `--lm-map-radius`, `--lm-map-accent`,
`--lm-map-marker-color`, `--lm-map-font`.

Events:

- `lm-ready` — the adapter finished mounting.
- `lm-view-change` — `{ view: { center, zoom, bearing, pitch } }`.
- `lm-marker-click` — `{ marker }`.
- `lm-error` — `{ message }`.

## Accessibility

- The wrapper is a labeled `region` and reports `aria-busy` while mounting.
- Zoom buttons have localized names and meet the 44px target size.
- Markers are exposed in a visually hidden list, and adapters create focusable
  marker buttons with labels.
- The element never relies on hover; controls are keyboard operable.
- `forced-colors` keeps borders, controls and focus visible with `CanvasText`
  and `Highlight`.
- RTL uses logical properties; the controls and attribution stay inside the
  viewport and a container query truncates the attribution on narrow maps.
- Default region, zoom, unsupported and error copy is localized through `msg()`
  (`Mapa`, `Acercar`, `Alejar` in Spanish).
- The component has no CSS animations or transitions, so reduced motion needs no
  override; camera motion belongs to the map adapter. `loading` exposes
  `aria-busy` while an adapter mounts.

## Related

- [Chart](./chart.md)
- [Sparkline](./sparkline.md)
