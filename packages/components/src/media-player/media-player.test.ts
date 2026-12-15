import { afterEach, describe, expect, it, vi } from 'vitest';
import './media-player.js';
import type { LmMediaPlayer } from './media-player.js';
import type { MediaAdapter } from './media-types.js';

function createPlayer(): LmMediaPlayer {
  const player = document.createElement('lm-media-player') as LmMediaPlayer;
  player.label = 'Demo media';
  document.body.append(player);
  return player;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('lm-media-player', () => {
  it('renders a labeled video region with custom controls', async () => {
    const player = createPlayer();
    player.src = 'clip.mp4';
    await player.updateComplete;

    const region = player.shadowRoot?.querySelector('[part~="base"]');
    expect(region?.getAttribute('role')).toBe('region');
    expect(region?.getAttribute('aria-label')).toBe('Demo media');
    expect(player.shadowRoot?.querySelector('video[part~="media"]')).not.toBeNull();
    expect(player.shadowRoot?.querySelector('[part~="play"]')).not.toBeNull();
    expect(player.shadowRoot?.querySelector('[part~="progress"]')).not.toBeNull();
    expect(player.shadowRoot?.querySelector('[part~="fullscreen"]')).not.toBeNull();
  });

  it('renders audio mode without the fullscreen control', async () => {
    const player = createPlayer();
    player.kind = 'audio';
    player.src = 'clip.mp3';
    await player.updateComplete;

    expect(player.shadowRoot?.querySelector('audio[part~="media"]')).not.toBeNull();
    expect(player.shadowRoot?.querySelector('video')).toBeNull();
    expect(player.shadowRoot?.querySelector('[part~="fullscreen"]')).toBeNull();
  });

  it('renders caption tracks and chapter navigation', async () => {
    const player = createPlayer();
    player.src = 'clip.mp4';
    player.tracks = [
      { src: 'en.vtt', srclang: 'en', label: 'English', default: true },
      { src: 'es.vtt', srclang: 'es', label: 'Español' },
    ];
    player.chapters = [
      { start: 0, label: 'Intro' },
      { start: 30, label: 'Demo' },
    ];
    await player.updateComplete;

    expect(player.shadowRoot?.querySelectorAll('track')).toHaveLength(2);
    expect(player.shadowRoot?.querySelector('[part~="captions"]')).not.toBeNull();
    expect(player.shadowRoot?.querySelector('[part~="chapters"]')).not.toBeNull();
    expect(player.activeTrack).toBe(0);
  });

  it('mounts an opt-in adapter, exposes qualities and destroys the session', async () => {
    const destroy = vi.fn();
    const selectQuality = vi.fn();
    const adapter: MediaAdapter = {
      id: 'fake',
      mount: async ({ update }) => {
        update({
          loading: false,
          qualities: [
            { id: 0, label: '720p', height: 720 },
            { id: 1, label: '1080p', height: 1080 },
          ],
        });
        return { destroy, selectQuality };
      },
    };
    const player = createPlayer();
    player.adapter = adapter;
    player.src = 'stream.m3u8';
    await player.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await player.updateComplete;

    expect(player.qualities.map((level) => level.label)).toEqual(['720p', '1080p']);
    expect(player.shadowRoot?.querySelector('[part~="quality"]')).not.toBeNull();

    player.remove();
    expect(destroy).toHaveBeenCalled();
  });

  it('applies programmatic quality changes to the adapter', async () => {
    const selectQuality = vi.fn();
    const adapter: MediaAdapter = {
      id: 'quality',
      mount: async ({ update }) => {
        update({
          qualities: [
            { id: 0, label: '720p', height: 720 },
            { id: 1, label: '1080p', height: 1080 },
          ],
        });
        return { destroy: vi.fn(), selectQuality };
      },
    };
    const player = createPlayer();
    player.adapter = adapter;
    player.src = 'stream.m3u8';
    await player.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await player.updateComplete;

    player.quality = 1;
    await player.updateComplete;
    expect(selectQuality).toHaveBeenCalledWith(1);
  });

  it('remounts the adapter after reconnecting', async () => {
    const mount = vi.fn(async ({ update }: Parameters<MediaAdapter['mount']>[0]) => {
      update({ loading: false });
      return { destroy: vi.fn(), selectQuality: vi.fn() };
    });
    const adapter: MediaAdapter = { id: 'reconnect', mount };
    const player = createPlayer();
    player.adapter = adapter;
    player.src = 'stream.m3u8';
    await player.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mount).toHaveBeenCalledTimes(1);

    player.remove();
    document.body.append(player);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mount).toHaveBeenCalledTimes(2);
  });

  it('toggles fullscreen and updates the control label', async () => {
    const player = createPlayer();
    player.src = 'clip.mp4';
    await player.updateComplete;
    const base = player.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    const button = player.shadowRoot?.querySelector<HTMLButtonElement>('[part~="fullscreen"]');
    expect(base).not.toBeNull();
    expect(button).not.toBeNull();
    if (!base || !button) return;
    const request = vi.fn(() => Promise.resolve());
    const exit = vi.fn(() => Promise.resolve());
    Object.defineProperty(base, 'requestFullscreen', { configurable: true, value: request });
    const originalExit = document.exitFullscreen;
    document.exitFullscreen = exit;

    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: base });
    button.click();
    expect(exit).toHaveBeenCalledOnce();

    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: null });
    document.dispatchEvent(new Event('fullscreenchange'));
    await player.updateComplete;
    expect(button.getAttribute('aria-label')).toBe('Fullscreen');
    expect(button.getAttribute('aria-pressed')).toBe('false');

    button.click();
    expect(request).toHaveBeenCalledOnce();
    document.exitFullscreen = originalExit;
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: null });
  });

  it('emits play and time updates and exposes the current chapter', async () => {
    const player = createPlayer();
    player.src = 'clip.mp4';
    player.chapters = [
      { start: 0, label: 'Intro' },
      { start: 20, label: 'Demo' },
    ];
    await player.updateComplete;

    const media = player.shadowRoot?.querySelector('video') as HTMLVideoElement;
    const play = vi.fn();
    media.play = play;
    Object.defineProperty(media, 'paused', { configurable: true, value: false });
    Object.defineProperty(media, 'duration', { configurable: true, value: 60 });
    Object.defineProperty(media, 'currentTime', { configurable: true, value: 25, writable: true });
    const onPlay = vi.fn();
    const onTime = vi.fn();
    const onChapter = vi.fn();
    player.addEventListener('lm-play', onPlay);
    player.addEventListener('lm-time-update', onTime);
    player.addEventListener('lm-chapter-change', onChapter);

    media.dispatchEvent(new Event('play'));
    media.dispatchEvent(new Event('timeupdate'));

    expect(onPlay).toHaveBeenCalledOnce();
    expect(onTime).toHaveBeenCalledOnce();
    expect(onChapter).toHaveBeenCalledOnce();
    expect(onChapter.mock.calls[0]?.[0].detail.chapter.label).toBe('Demo');
  });

  it('shows adapter errors and emits lm-error', async () => {
    const adapter: MediaAdapter = {
      id: 'broken',
      mount: async ({ update }) => {
        update({ error: 'Manifest unavailable' });
        return { destroy: vi.fn() };
      },
    };
    const player = createPlayer();
    const onError = vi.fn();
    player.addEventListener('lm-error', onError);
    player.adapter = adapter;
    player.src = 'bad.mpd';
    await player.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await player.updateComplete;

    expect(player.shadowRoot?.querySelector('[part~="message"]')?.textContent).toContain(
      'Manifest unavailable',
    );
    expect(onError).toHaveBeenCalled();
  });
});
