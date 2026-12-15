# Media player

Status: **experimental**.

`<lm-media-player>` plays audio and video over native media elements with
custom accessible controls. Streaming protocols are opt-in adapters: HLS and
DASH live in separate subpaths and never enter the element bundle. DRM is out
of scope for v1.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '@lumbre-ui/components/media-player';
```

## Examples

Basic video:

```html
<lm-media-player
  label="Product tour"
  src="tour.mp4"
  poster="tour.jpg"
  preload="metadata"
></lm-media-player>
```

Audio with chapters and captions:

```html
<lm-media-player
  kind="audio"
  label="Interview"
  src="interview.mp3"
  .chapters=${[
    { start: 0, label: 'Introduction' },
    { start: 90, label: 'First question' },
  ]}
  .tracks=${[
    { src: 'interview-en.vtt', srclang: 'en', label: 'English' },
    { src: 'interview-es.vtt', srclang: 'es', label: 'Español' },
  ]}
></lm-media-player>
```

Streaming with HLS:

```ts
import '@lumbre-ui/components/media-player';
import { hlsMediaAdapter } from '@lumbre-ui/components/media-player/hls';

const player = document.querySelector('lm-media-player');
player.adapter = hlsMediaAdapter();
player.src = 'https://example.com/live.m3u8';
```

DASH uses `dashMediaAdapter()` from
`@lumbre-ui/components/media-player/dash`. Install `hls.js` or `dashjs` as a
peer when the matching adapter is used. The playground Media player page has a
source selector for native MP4, HLS and DASH with public demo streams; it
displays quality changes and adapter errors so streaming can be validated
without extra setup.

## API

| Attribute     | Property      | Type                           | Default    | Description                          |
| ------------- | ------------- | ------------------------------ | ---------- | ------------------------------------ |
| `src`         | `src`         | `string`                       | `""`       | Media source URL                     |
| `kind`        | `kind`        | `video \| audio`               | `video`    | Native playback surface              |
| `label`       | `label`       | `string`                       | `""`       | Accessible name of the player        |
| `poster`      | `poster`      | `string`                       | `""`       | Video poster                         |
| `preload`     | `preload`     | `none \| metadata \| auto`     | `metadata` | Native preload strategy              |
| `autoplay`    | `autoplay`    | `boolean`                      | `false`    | Starts playback automatically        |
| `muted`       | `muted`       | `boolean`                      | `false`    | Mutes the media                      |
| `loop`        | `loop`        | `boolean`                      | `false`    | Loops playback                       |
| `controls`    | `controls`    | `boolean`                      | `true`     | Shows the custom control bar         |
| `playsinline` | `playsinline` | `boolean`                      | `false`    | Inline video playback on mobile      |
| `crossorigin` | `crossOrigin` | `string`                       | `""`       | CORS mode for media and text tracks  |
| `volume`      | `volume`      | `number`                       | `1`        | Volume between 0 and 1               |
| —             | `tracks`      | `readonly MediaTrack[]`        | `[]`       | Text tracks                          |
| —             | `chapters`    | `readonly MediaChapter[]`      | `[]`       | Timeline chapters                    |
| —             | `adapter`     | `MediaAdapter \| undefined`    | —          | Opt-in streaming adapter             |
| —             | `qualities`   | `readonly MediaQualityLevel[]` | `[]`       | Levels reported by the adapter       |
| `quality`     | `quality`     | `number`                       | `-1`       | Selected level or `-1` for automatic |

Parts: `base`, `stage`, `media`, `overlay`, `controls`, `play`, `time`, `progress`,
`volume`, `mute`, `chapters`, `chapter`, `captions`, `quality`, `fullscreen`,
`message`, `loading`.

CSS custom properties: `--lm-media-bg`, `--lm-media-fg`, `--lm-media-border`,
`--lm-media-radius`, `--lm-media-accent`, `--lm-media-max-block`, `--lm-media-font`.

Events:

- `lm-play` / `lm-pause` — `{ currentTime, duration }`.
- `lm-time-update` — `{ currentTime, duration }`.
- `lm-ended`.
- `lm-chapter-change` — `{ chapter, index }`.
- `lm-quality-change` — `{ quality, level }`.
- `lm-error` — `{ message, code }`.

The player does not persist preferences and does not select a source by itself;
the application assigns `src` and optionally an adapter.

## Mobile and touch

- Controls use 44px touch targets, a full-width seek bar below 30rem and a
  centered play overlay on paused video.
- Volume and captions/chapter/quality selectors rearrange through container
  queries; the page never scrolls horizontally on narrow screens.
- Fullscreen uses the Fullscreen API and falls back to iOS video fullscreen.

## Accessibility

- The wrapper is a labeled `region`; native controls are replaced by buttons,
  ranges and selects with localized accessible names.
- Play/pause, seek, volume, mute, chapters, captions and quality are reachable
  and operable with the keyboard.
- Captions are native `<track>` elements; the selector changes their `mode`.
- The current time uses `tabular-nums`; controls use logical properties and work
  in RTL.
- `forced-colors` keeps borders and focus visible.
- No essential information depends on hover or color alone.
- Built-in control names, loading text and playback-error messages are localized
  through `msg()` (`Reproducir`, `Buscar`, `Capítulos`, `Subtítulos`,
  `Cargando contenido multimedia` in Spanish) and update when the locale changes.
- `loading` sets `aria-busy` and shows a localized status; playback errors use
  `role="alert"`.
- Container queries wrap transport controls and hide the volume slider on narrow
  containers; controls meet the touch target and use logical properties for RTL.
- Forced-colors mode maps borders, focus, overlay and loading controls to
  `CanvasText`, `ButtonFace`, `ButtonText` and `Highlight`. The component has no
  CSS animations or transitions, so reduced motion needs no override; native
  media motion is controlled by the browser.

## Related

- [Editor](./editor.md)
- [Terminal](./terminal.md)
