// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/media-player';
import '@lumbre-ui/components/select';
import type { LmMediaPlayer, LmSelect } from '@lumbre-ui/components';
import { hlsMediaAdapter } from '@lumbre-ui/components/media-player/hls';
import { dashMediaAdapter } from '@lumbre-ui/components/media-player/dash';

const markup = `
    <section class="section" data-page="media-player">
      <h2>Media player</h2>
      <p class="muted">
        Superficie nativa con controles accesibles, subtítulos, capítulos y calidad opt-in. Los
        adapters HLS/DASH viven en subpaths separados y no entran en el bundle del elemento.
      </p>
      <lm-media-player
        id="media-video"
        label="Flower video"
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
        poster="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.jpg"
        style="max-inline-size: 36rem"
      ></lm-media-player>
      <lm-media-player
        id="media-audio"
        kind="audio"
        label="Demo audio"
        src="/media/demo.wav"
        style="max-inline-size: 36rem"
      ></lm-media-player>
      <p id="media-status" class="muted"></p>
    </section>

    <section class="section" data-page="media-player">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="media-captions" label="Captions" value="on">
          <option value="on">On</option>
          <option value="off">Off</option>
        </lm-select>
        <lm-select id="media-volume" label="Volume" value="0.8">
          <option value="0.2">20%</option>
          <option value="0.5">50%</option>
          <option value="0.8">80%</option>
          <option value="1">100%</option>
        </lm-select>
        <lm-select id="media-source" label="Streaming source" value="mp4">
          <option value="mp4">MP4 (native)</option>
          <option value="hls">HLS · hls.js</option>
          <option value="dash">DASH · dash.js</option>
        </lm-select>
      </div>
      <lm-media-player
        id="media-demo"
        label="Configured media"
        style="margin-block-start: var(--lm-space-3); max-inline-size: 36rem"
      ></lm-media-player>
      <p id="media-demo-status" class="muted"></p>
      <p class="muted">
        HLS and DASH use public demo streams and need network access. The quality selector appears
        when the adapter reports levels; errors are surfaced through <code>lm-error</code>.
      </p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const video = document.querySelector<LmMediaPlayer>('#media-video');
  const audio = document.querySelector<LmMediaPlayer>('#media-audio');
  const mediaStatus = document.querySelector<HTMLElement>('#media-status');
  const mediaDemo = document.querySelector<LmMediaPlayer>('#media-demo');
  const mediaCaptions = document.querySelector<LmSelect>('#media-captions');
  const mediaVolume = document.querySelector<LmSelect>('#media-volume');
  const mediaSource = document.querySelector<LmSelect>('#media-source');
  const mediaDemoStatus = document.querySelector<HTMLElement>('#media-demo-status');

  if (video) {
    video.chapters = [
      { start: 0, label: 'Opening' },
      { start: 2, label: 'Flowers' },
    ];
  }
  if (audio) {
    audio.chapters = [
      { start: 0, label: 'Start' },
      { start: 0.5, label: 'Halfway' },
    ];
    audio.tracks = [{ src: '/media/demo.vtt', srclang: 'en', label: 'English', default: true }];
  }
  if (mediaStatus) {
    mediaStatus.textContent = 'native video + audio · chapters · captions · custom controls';
  }

  const SOURCES: Record<
    string,
    { label: string; src: string; createAdapter: () => LmMediaPlayer['adapter'] }
  > = {
    mp4: {
      label: 'MP4 native',
      src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      createAdapter: () => undefined,
    },
    hls: {
      label: 'HLS · hls.js',
      src: 'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8',
      createAdapter: () => hlsMediaAdapter(),
    },
    dash: {
      label: 'DASH · dash.js',
      src: 'https://dash.akamaized.net/akamai/bbb_30fps/bbb_30fps.mpd',
      createAdapter: () => dashMediaAdapter(),
    },
  };

  let currentSource = 'mp4';
  let currentPlayback = 'paused';
  let currentQualities = 0;

  function renderMediaStatus(message?: string): void {
    if (!mediaDemoStatus) return;
    if (message) {
      mediaDemoStatus.textContent = message;
      return;
    }
    mediaDemoStatus.textContent = `${SOURCES[currentSource]?.label ?? currentSource} · ${currentPlayback} · ${currentQualities} qualities · volume ${Math.round(
      (mediaDemo?.volume ?? 1) * 100,
    )}%`;
  }

  function updateMediaDemo(): void {
    if (!mediaDemo) return;
    currentSource = mediaSource?.value ?? 'mp4';
    const source = SOURCES[currentSource] ?? SOURCES.mp4!;
    currentPlayback = 'paused';
    currentQualities = 0;
    mediaDemo.adapter = source.createAdapter();
    mediaDemo.src = source.src;
    mediaDemo.kind = 'video';
    mediaDemo.volume = Number(mediaVolume?.value ?? 0.8);
    const captions = mediaCaptions?.value !== 'off';
    mediaDemo.tracks = captions
      ? [{ src: '/media/demo.vtt', srclang: 'en', label: 'English', default: true }]
      : [];
    mediaDemo.chapters = [
      { start: 0, label: 'Start' },
      { start: 20, label: 'Next segment' },
    ];
    renderMediaStatus();
  }

  mediaDemo?.addEventListener('lm-quality-change', () => {
    currentQualities = mediaDemo.qualities.length;
    renderMediaStatus();
  });
  mediaDemo?.addEventListener('lm-play', () => {
    currentPlayback = 'playing';
    renderMediaStatus();
  });
  mediaDemo?.addEventListener('lm-pause', () => {
    currentPlayback = 'paused';
    renderMediaStatus();
  });
  mediaDemo?.addEventListener('lm-error', (event) => {
    const detail = (event as CustomEvent<{ message: string }>).detail;
    renderMediaStatus(`error · ${detail.message}`);
  });

  for (const select of [mediaCaptions, mediaVolume, mediaSource]) {
    select?.addEventListener('lm-change', updateMediaDemo);
  }
  updateMediaDemo();
}
