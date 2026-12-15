import { html, nothing, svg, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { mediaPlayerStyles } from './media-player.styles.js';
import type {
  MediaAdapter,
  MediaAdapterState,
  MediaAdapterSession,
  MediaChapter,
  MediaPlayerChapterDetail,
  MediaPlayerErrorDetail,
  MediaPlayerKind,
  MediaPlayerPlayDetail,
  MediaPlayerQualityDetail,
  MediaPlayerTimeDetail,
  MediaPreload,
  MediaQualityLevel,
  MediaTrack,
} from './media-types.js';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (value: number): string => String(value).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(secs)}` : `${minutes}:${pad(secs)}`;
}

/**
 * An accessible audio and video player over native media elements.
 *
 * The element renders `<video>` or `<audio>` as the playback surface and adds
 * its own keyboard-accessible controls, captions selector, chapters and
 * quality selector. Streaming protocols are not bundled: assign an opt-in
 * adapter from `@lumbre-ui/components/media-player/hls` or
 * `@lumbre-ui/components/media-player/dash`. DRM is out of scope for v1.
 *
 * @summary Accessible audio and video player with opt-in streaming adapters.
 *
 * @customElement lm-media-player
 *
 * @part base - The player wrapper.
 * @part stage - Media and overlay wrapper.
 * @part media - The native video or audio element.
 * @part overlay - Large play button over a paused video.
 * @part controls - The custom control bar.
 * @part play - Play/pause button.
 * @part time - Current and total time.
 * @part progress - Seek slider.
 * @part volume - Volume slider.
 * @part mute - Mute toggle.
 * @part chapters - Chapter selector.
 * @part chapter - Current chapter label.
 * @part captions - Captions track selector.
 * @part quality - Streaming quality selector.
 * @part fullscreen - Fullscreen button.
 * @part message - Error message.
 * @part loading - Loading status message.
 *
 * @cssprop --lm-media-bg - Surface background behind the media.
 * @cssprop --lm-media-fg - Surface foreground.
 * @cssprop --lm-media-border - Border color.
 * @cssprop --lm-media-radius - Corner radius.
 * @cssprop --lm-media-accent - Accent color for controls and focus.
 * @cssprop --lm-media-max-block - Maximum block size of the video.
 * @cssprop --lm-media-font - Font family.
 *
 * @fires lm-play - Emitted when playback starts. Detail: `{ currentTime, duration }`.
 * @fires lm-pause - Emitted when playback pauses. Detail: `{ currentTime, duration }`.
 * @fires lm-time-update - Emitted on time updates. Detail: `{ currentTime, duration }`.
 * @fires lm-ended - Emitted when playback reaches the end.
 * @fires lm-chapter-change - Emitted when the active chapter changes.
 * @fires lm-quality-change - Emitted when the selected quality changes.
 * @fires lm-error - Emitted on playback or adapter errors. Detail: `{ message, code }`.
 */
export class LmMediaPlayer extends LumbreElement {
  static styles = mediaPlayerStyles;

  static properties = {
    src: { type: String },
    kind: { type: String, reflect: true },
    label: { type: String },
    poster: { type: String },
    preload: { type: String },
    autoplay: { type: Boolean, reflect: true },
    muted: { type: Boolean, reflect: true },
    loop: { type: Boolean, reflect: true },
    controls: { type: Boolean, reflect: true },
    playsinline: { attribute: 'playsinline', type: Boolean },
    crossOrigin: { attribute: 'crossorigin', type: String },
    volume: { type: Number },
    tracks: { attribute: false },
    chapters: { attribute: false },
    adapter: { attribute: false },
    loading: { type: Boolean, reflect: true },
    errorMessage: { state: true },
    qualities: { attribute: false },
    quality: { type: Number },
    playing: { state: true },
    currentTime: { state: true },
    duration: { state: true },
    chapterIndex: { state: true },
    activeTrack: { state: true },
  };

  /** Media source URL. */
  declare src: string;
  /** Video or audio surface. */
  declare kind: MediaPlayerKind;
  /** Accessible name of the player. */
  declare label: string;
  /** Poster image URL for video. */
  declare poster: string;
  /** Preload strategy forwarded to the media element. */
  declare preload: MediaPreload;
  /** Starts playback automatically when allowed by the browser. */
  declare autoplay: boolean;
  /** Mutes the media element. */
  declare muted: boolean;
  /** Loops playback. */
  declare loop: boolean;
  /** Shows the custom control bar. */
  declare controls: boolean;
  /** Requests inline playback on mobile browsers. */
  declare playsinline: boolean;
  /** CORS mode for cross-origin media and text tracks. */
  declare crossOrigin: string;
  /** Playback volume between 0 and 1. */
  declare volume: number;
  /** Text tracks rendered as native `<track>` elements. */
  declare tracks: readonly MediaTrack[];
  /** Chapters shown in the chapter selector and emitted as the timeline advances. */
  declare chapters: readonly MediaChapter[];
  /** Opt-in streaming adapter; `undefined` uses the native media element directly. */
  declare adapter?: MediaAdapter;
  /** True while an adapter loads its manifest or media. */
  declare loading: boolean;
  /** Available quality levels reported by the active adapter. */
  declare qualities: readonly MediaQualityLevel[];
  /** Selected quality index, or `-1` for automatic selection. */
  declare quality: number;
  /** Whether the media element is currently playing. */
  declare playing: boolean;
  /** Current playback position in seconds. */
  declare currentTime: number;
  /** Media duration in seconds. */
  declare duration: number;
  /** Index of the active chapter, or `-1`. */
  declare chapterIndex: number;
  /** Active text track index, or `-1` when captions are off. */
  declare activeTrack: number;

  private errorMessage = '';
  private adapterSession?: MediaAdapterSession;
  private adapterToken = 0;
  private lastQualityRequest = -1;
  private isFullscreen = false;

  constructor() {
    super();
    this.src = '';
    this.kind = 'video';
    this.label = '';
    this.poster = '';
    this.preload = 'metadata';
    this.autoplay = false;
    this.muted = false;
    this.loop = false;
    this.controls = true;
    this.playsinline = false;
    this.crossOrigin = '';
    this.volume = 1;
    this.tracks = [];
    this.chapters = [];
    this.loading = false;
    this.qualities = [];
    this.quality = -1;
    this.playing = false;
    this.currentTime = 0;
    this.duration = 0;
    this.chapterIndex = -1;
    this.activeTrack = -1;
    enableLocaleUpdates(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener('fullscreenchange', this.handleFullscreenChange);
    if (this.hasUpdated) void this.setupMedia();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener('fullscreenchange', this.handleFullscreenChange);
    this.isFullscreen = false;
    this.destroyAdapter();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.has('tracks')) {
      const preferred = this.tracks.findIndex((track) => track.default);
      this.activeTrack = preferred;
    }
    if (changed.has('chapters')) {
      this.chapterIndex = this.chapterAt(this.currentTime);
    }
    if (changed.has('adapter') || changed.has('src') || changed.has('kind')) {
      void this.setupMedia();
    }
    if (changed.has('quality') && this.quality !== this.lastQualityRequest) {
      this.lastQualityRequest = this.quality;
      this.adapterSession?.selectQuality?.(this.quality);
    }
    if (changed.has('tracks') || changed.has('activeTrack')) this.syncTextTracks();
  }

  private mediaElement(): HTMLMediaElement | null {
    return this.renderRoot.querySelector<HTMLMediaElement>('video, audio');
  }

  private destroyAdapter(): void {
    this.adapterToken += 1;
    try {
      this.adapterSession?.destroy();
    } catch {
      // Adapters clean up best-effort; a teardown failure must not leak.
    }
    this.adapterSession = undefined;
  }

  private setError(message: string, code?: number): void {
    if (this.errorMessage === message) return;
    this.errorMessage = message;
    this.dispatchEvent(
      new CustomEvent<MediaPlayerErrorDetail>('lm-error', {
        detail: { message, code },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private async setupMedia(): Promise<void> {
    const media = this.mediaElement();
    if (!media) return;
    this.errorMessage = '';
    this.qualities = [];
    this.quality = -1;
    this.lastQualityRequest = -1;
    this.loading = false;
    this.currentTime = 0;
    this.duration = 0;
    this.playing = false;
    this.chapterIndex = this.chapterAt(0);
    this.destroyAdapter();
    const token = this.adapterToken;
    if (this.adapter && this.src) {
      this.loading = true;
      try {
        const session = await this.adapter.mount({
          media,
          source: this.src,
          update: (state) => this.applyAdapterState(token, state),
        });
        if (token !== this.adapterToken) {
          session.destroy();
          return;
        }
        this.adapterSession = session;
        this.loading = false;
      } catch (error) {
        if (token !== this.adapterToken) return;
        this.loading = false;
        const message =
          error instanceof Error && error.message
            ? error.message
            : msg('Media playback failed.', { id: 'media.error' });
        this.setError(message);
      }
      return;
    }
    if (this.src) {
      media.src = this.src;
      media.load();
    } else {
      media.removeAttribute('src');
      media.load();
    }
  }

  private applyAdapterState(token: number, state: MediaAdapterState): void {
    if (token !== this.adapterToken) return;
    if (state.qualities) this.qualities = state.qualities;
    if (typeof state.quality === 'number') {
      this.lastQualityRequest = state.quality;
      this.quality = state.quality;
    }
    if (typeof state.loading === 'boolean') this.loading = state.loading;
    if (state.error) this.setError(state.error);
  }

  private chapterAt(time: number): number {
    if (this.chapters.length === 0) return -1;
    let index = -1;
    for (let cursor = 0; cursor < this.chapters.length; cursor += 1) {
      const chapter = this.chapters[cursor];
      if (chapter && Number.isFinite(chapter.start) && time >= chapter.start) index = cursor;
    }
    return index;
  }

  private syncTextTracks(): void {
    const media = this.mediaElement();
    const textTracks = media?.textTracks;
    if (!textTracks) return;
    for (let index = 0; index < textTracks.length; index += 1) {
      const track = textTracks[index];
      if (!track) continue;
      track.mode = index === this.activeTrack ? 'showing' : 'disabled';
    }
  }

  private maybePlay(media: HTMLMediaElement): void {
    const result = media.play();
    if (result && typeof result.catch === 'function') {
      void result.catch((error: unknown) => {
        const message =
          error instanceof Error && error.message
            ? error.message
            : msg('Media playback failed.', { id: 'media.error' });
        this.setError(message);
      });
    }
  }

  private togglePlay(): void {
    const media = this.mediaElement();
    if (!media) return;
    if (media.paused) this.maybePlay(media);
    else media.pause();
  }

  private handleMediaClick = (event: MouseEvent): void => {
    if (this.kind !== 'video') return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, input, select')) return;
    this.togglePlay();
  };

  private seek(time: number): void {
    const media = this.mediaElement();
    if (!media) return;
    const max = Number.isFinite(media.duration) ? media.duration : time;
    const next = Math.min(Math.max(0, time), Math.max(0, max));
    media.currentTime = next;
    this.currentTime = next;
  }

  private handlePlay = (): void => {
    const media = this.mediaElement();
    this.playing = true;
    this.dispatchEvent(
      new CustomEvent<MediaPlayerPlayDetail>('lm-play', {
        detail: { currentTime: media?.currentTime ?? 0, duration: media?.duration ?? 0 },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private handlePause = (): void => {
    const media = this.mediaElement();
    this.playing = false;
    this.dispatchEvent(
      new CustomEvent<MediaPlayerPlayDetail>('lm-pause', {
        detail: { currentTime: media?.currentTime ?? 0, duration: media?.duration ?? 0 },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private handleTimeUpdate = (): void => {
    const media = this.mediaElement();
    if (!media) return;
    const currentTime = Number.isFinite(media.currentTime) ? media.currentTime : 0;
    const duration = Number.isFinite(media.duration) ? media.duration : 0;
    this.currentTime = currentTime;
    if (duration !== this.duration) this.duration = duration;
    this.dispatchEvent(
      new CustomEvent<MediaPlayerTimeDetail>('lm-time-update', {
        detail: { currentTime, duration },
        bubbles: true,
        composed: true,
      }),
    );
    const nextChapter = this.chapterAt(currentTime);
    if (nextChapter !== this.chapterIndex) {
      this.chapterIndex = nextChapter;
      this.dispatchEvent(
        new CustomEvent<MediaPlayerChapterDetail>('lm-chapter-change', {
          detail: { chapter: this.chapters[nextChapter] ?? null, index: nextChapter },
          bubbles: true,
          composed: true,
        }),
      );
    }
  };

  private handleLoadedMetadata = (): void => {
    const media = this.mediaElement();
    if (!media) return;
    if (Number.isFinite(media.duration)) this.duration = media.duration;
    this.loading = false;
    this.syncTextTracks();
  };

  private handleEnded = (): void => {
    this.playing = false;
    this.dispatchEvent(new CustomEvent('lm-ended', { bubbles: true, composed: true }));
  };

  private handleMediaError = (): void => {
    const media = this.mediaElement();
    const code = media?.error?.code;
    const message = media?.error?.message || msg('Media playback failed.', { id: 'media.error' });
    this.loading = false;
    this.setError(message, code);
  };

  private handleVolumeChange = (): void => {
    const media = this.mediaElement();
    if (!media) return;
    if (media.muted !== this.muted) this.muted = media.muted;
    if (media.volume !== this.volume) this.volume = media.volume;
  };

  private selectQuality(index: number): void {
    this.lastQualityRequest = index;
    this.quality = index;
    this.adapterSession?.selectQuality?.(index);
    this.dispatchEvent(
      new CustomEvent<MediaPlayerQualityDetail>('lm-quality-change', {
        detail: { quality: index, level: this.qualities[index] ?? null },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private handleFullscreenChange = (): void => {
    const base = this.renderRoot.querySelector<HTMLElement>('[part="base"]');
    const next = Boolean(base && document.fullscreenElement === base);
    if (next === this.isFullscreen) return;
    this.isFullscreen = next;
    this.requestUpdate();
  };

  private toggleFullscreen(): void {
    const base = this.renderRoot.querySelector<HTMLElement>('[part="base"]');
    if (base && document.fullscreenElement === base) {
      if (typeof document.exitFullscreen === 'function') {
        void document.exitFullscreen().catch(() => undefined);
      }
      return;
    }
    if (base?.requestFullscreen) {
      void base.requestFullscreen().catch(() => undefined);
      return;
    }
    const media = this.mediaElement() as
      (HTMLMediaElement & { webkitEnterFullscreen?: () => void }) | null;
    media?.webkitEnterFullscreen?.();
  }

  private renderTracks() {
    return this.tracks.map(
      (track) =>
        html`<track
          kind=${track.kind ?? 'subtitles'}
          src=${track.src}
          srclang=${track.srclang}
          label=${track.label}
          ?default=${Boolean(track.default)}
        />`,
    );
  }

  private renderMedia() {
    if (this.kind === 'audio') {
      return html`<audio
        part="media"
        class="media"
        ?autoplay=${this.autoplay}
        ?loop=${this.loop}
        .muted=${this.muted}
        .volume=${this.volume}
        preload=${this.preload}
        crossorigin=${this.crossOrigin || nothing}
        @play=${this.handlePlay}
        @pause=${this.handlePause}
        @timeupdate=${this.handleTimeUpdate}
        @durationchange=${this.handleLoadedMetadata}
        @loadedmetadata=${this.handleLoadedMetadata}
        @ended=${this.handleEnded}
        @error=${this.handleMediaError}
        @volumechange=${this.handleVolumeChange}
        @click=${this.handleMediaClick}
      >
        ${this.renderTracks()}
      </audio>`;
    }
    return html`<video
      part="media"
      class="media video"
      poster=${this.poster || nothing}
      ?playsinline=${this.playsinline}
      ?autoplay=${this.autoplay}
      ?loop=${this.loop}
      .muted=${this.muted}
      .volume=${this.volume}
      preload=${this.preload}
      crossorigin=${this.crossOrigin || nothing}
      @play=${this.handlePlay}
      @pause=${this.handlePause}
      @timeupdate=${this.handleTimeUpdate}
      @durationchange=${this.handleLoadedMetadata}
      @loadedmetadata=${this.handleLoadedMetadata}
      @ended=${this.handleEnded}
      @error=${this.handleMediaError}
      @volumechange=${this.handleVolumeChange}
      @click=${this.handleMediaClick}
    >
      ${this.renderTracks()}
    </video>`;
  }

  private renderControls() {
    if (!this.controls) return nothing;
    const playLabel = this.playing
      ? msg('Pause', { id: 'media.pause' })
      : msg('Play', { id: 'media.play' });
    const muteLabel = this.muted
      ? msg('Unmute', { id: 'media.unmute' })
      : msg('Mute', { id: 'media.mute' });
    const timeText = `${formatTime(this.currentTime)} / ${formatTime(this.duration)}`;
    const chapter = this.chapters[this.chapterIndex] ?? null;
    const hasExtras =
      this.chapters.length > 0 || this.tracks.length > 0 || this.qualities.length > 0 || chapter;
    return html`<div part="controls" class="controls">
      <div class="transport">
        <button
          part="play"
          class="control"
          type="button"
          aria-label=${playLabel}
          @click=${() => this.togglePlay()}
        >
          ${
            this.playing
              ? svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h3v12H4zM9 2h3v12H9z" /></svg>`
              : svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l9 6-9 6z" /></svg>`
          }
        </button>
        <span part="time" class="time" aria-live="off">${timeText}</span>
        <input
          part="progress"
          class="progress"
          type="range"
          min="0"
          max=${this.duration > 0 ? this.duration : 1}
          step="0.1"
          .value=${String(this.currentTime)}
          aria-label=${msg('Seek', { id: 'media.seek' })}
          aria-valuetext=${timeText}
          ?disabled=${!(this.duration > 0)}
          @input=${(event: Event) => this.seek(Number((event.target as HTMLInputElement).value))}
        />
        <button
          part="mute"
          class="control"
          type="button"
          aria-label=${muteLabel}
          @click=${() => (this.muted = !this.muted)}
        >
          ${
            this.muted
              ? svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2zM11 5l4 6m0-6l-4 6" fill="none" stroke="currentColor" stroke-width="1.4" /></svg>`
              : svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z" /></svg>`
          }
        </button>
        <input
          part="volume"
          class="volume"
          type="range"
          min="0"
          max="1"
          step="0.05"
          .value=${String(this.muted ? 0 : this.volume)}
          aria-label=${msg('Volume', { id: 'media.volume' })}
          @input=${(event: Event) =>
            this.setVolume(Number((event.target as HTMLInputElement).value))}
        />
        ${
          this.kind === 'video'
            ? html`<button
                part="fullscreen"
                class="control"
                type="button"
                aria-label=${
                  this.isFullscreen
                    ? msg('Exit fullscreen', { id: 'media.exitFullscreen' })
                    : msg('Fullscreen', { id: 'media.fullscreen' })
                }
                aria-pressed=${this.isFullscreen ? 'true' : 'false'}
                @click=${() => this.toggleFullscreen()}
              >
                ${svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h4v2H4v2H2zM10 2h4v4h-2V4h-2zM2 10h2v2h2v2H2zM12 10h2v4h-4v-2h2z" /></svg>`}
              </button>`
            : nothing
        }
      </div>
      ${
        hasExtras
          ? html`<div class="extras">
              ${
                this.chapters.length > 0
                  ? html`<select
                      part="chapters"
                      aria-label=${msg('Chapters', { id: 'media.chapters' })}
                      .value=${String(this.chapterIndex)}
                      @change=${(event: Event) => {
                        const index = Number((event.target as HTMLSelectElement).value);
                        const target = this.chapters[index];
                        if (target) this.seek(target.start);
                      }}
                    >
                      ${this.chapters.map(
                        (entry, index) =>
                          html`<option
                            value=${String(index)}
                            ?selected=${index === this.chapterIndex}
                          >
                            ${entry.label}
                          </option>`,
                      )}
                    </select>`
                  : nothing
              }
              ${
                this.tracks.length > 0
                  ? html`<select
                      part="captions"
                      aria-label=${msg('Captions', { id: 'media.captions' })}
                      .value=${String(this.activeTrack)}
                      @change=${(event: Event) => {
                        this.activeTrack = Number((event.target as HTMLSelectElement).value);
                      }}
                    >
                      <option value="-1" ?selected=${this.activeTrack === -1}>
                        ${msg('Captions off', { id: 'media.captionsOff' })}
                      </option>
                      ${this.tracks.map(
                        (track, index) =>
                          html`<option
                            value=${String(index)}
                            ?selected=${index === this.activeTrack}
                          >
                            ${track.label}
                          </option>`,
                      )}
                    </select>`
                  : nothing
              }
              ${
                this.qualities.length > 0
                  ? html`<select
                      part="quality"
                      aria-label=${msg('Quality', { id: 'media.quality' })}
                      .value=${String(this.quality)}
                      @change=${(event: Event) =>
                        this.selectQuality(Number((event.target as HTMLSelectElement).value))}
                    >
                      <option value="-1" ?selected=${this.quality === -1}>
                        ${msg('Auto', { id: 'media.qualityAuto' })}
                      </option>
                      ${this.qualities.map(
                        (level, index) =>
                          html`<option value=${String(index)} ?selected=${index === this.quality}>
                            ${level.label}
                          </option>`,
                      )}
                    </select>`
                  : nothing
              }
              ${chapter ? html`<p part="chapter" class="chapter">${chapter.label}</p>` : nothing}
            </div>`
          : nothing
      }
    </div>`;
  }

  private setVolume(value: number): void {
    const next = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
    this.volume = next;
    if (next > 0 && this.muted) this.muted = false;
  }

  protected render() {
    const name = this.label || msg('Media player', { id: 'media.label' });
    const playLabel = this.playing
      ? msg('Pause', { id: 'media.pause' })
      : msg('Play', { id: 'media.play' });
    const showOverlay = this.kind === 'video' && !this.playing && Boolean(this.src || this.adapter);
    return html`<div
      part="base"
      class="base"
      role="region"
      aria-label=${name}
      aria-busy=${this.loading ? 'true' : 'false'}
    >
      <div part="stage" class="stage">
        ${this.renderMedia()}
        ${
          showOverlay
            ? html`<button
                part="overlay"
                class="overlay"
                type="button"
                aria-label=${playLabel}
                @click=${() => this.togglePlay()}
              >
                ${svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l9 6-9 6z" /></svg>`}
              </button>`
            : nothing
        }
        ${
          this.loading
            ? html`<p part="loading" class="loading" role="status">
                ${msg('Loading media', { id: 'media.loading' })}
              </p>`
            : nothing
        }
      </div>
      ${this.renderControls()}
      ${
        this.errorMessage
          ? html`<p part="message" class="message" role="alert">${this.errorMessage}</p>`
          : nothing
      }
    </div>`;
  }
}

defineElement('lm-media-player', LmMediaPlayer);

declare global {
  interface HTMLElementTagNameMap {
    'lm-media-player': LmMediaPlayer;
  }
}
