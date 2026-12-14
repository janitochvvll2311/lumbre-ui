// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/media-player';
import '@lumbre-ui/components/select';
import type { LmMediaPlayer, LmSelect } from '@lumbre-ui/components';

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
        <lm-select id="media-kind" label="Kind" value="audio">
          <option value="audio">Audio</option>
          <option value="video">Video</option>
        </lm-select>
      </div>
      <lm-media-player
        id="media-demo"
        label="Configured media"
        style="margin-block-start: var(--lm-space-3); max-inline-size: 36rem"
      ></lm-media-player>
      <p id="media-demo-status" class="muted"></p>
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
  const mediaKind = document.querySelector<LmSelect>('#media-kind');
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

  function updateMediaDemo(): void {
    if (!mediaDemo) return;
    const kind = (mediaKind?.value ?? 'audio') as LmMediaPlayer['kind'];
    mediaDemo.kind = kind;
    mediaDemo.src = kind === 'audio' ? '/media/demo.wav' : '';
    mediaDemo.volume = Number(mediaVolume?.value ?? 0.8);
    const captions = mediaCaptions?.value !== 'off';
    mediaDemo.tracks = captions
      ? [{ src: '/media/demo.vtt', srclang: 'en', label: 'English', default: true }]
      : [];
    mediaDemo.chapters = [
      { start: 0, label: 'Start' },
      { start: 0.5, label: 'Halfway' },
    ];
    if (mediaDemoStatus) {
      mediaDemoStatus.textContent = `${kind} · ${captions ? 'captions on' : 'captions off'} · volume ${Math.round(
        mediaDemo.volume * 100,
      )}%`;
    }
  }

  for (const select of [mediaCaptions, mediaVolume, mediaKind]) {
    select?.addEventListener('lm-change', updateMediaDemo);
  }
  updateMediaDemo();
}
