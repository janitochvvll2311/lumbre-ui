import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './media-player.js';
import type { LmMediaPlayer } from './media-player.js';

function createPlayer(kind: LmMediaPlayer['kind'] = 'video'): LmMediaPlayer {
  const player = document.createElement('lm-media-player') as LmMediaPlayer;
  player.kind = kind;
  player.label = 'Demo media';
  player.src = kind === 'video' ? 'clip.mp4' : 'clip.mp3';
  player.tracks = [{ src: 'captions.vtt', srclang: 'en', label: 'English' }];
  player.chapters = [
    { start: 0, label: 'Intro' },
    { start: 20, label: 'Demo' },
  ];
  document.body.append(player);
  return player;
}

afterEach(() => {
  resetViewport();
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-media-player in the browser', () => {
  it.each(['video', 'audio'] as const)(
    'is axe clean for %s in light and dark themes',
    async (kind) => {
      const player = createPlayer(kind);
      await player.updateComplete;
      for (const theme of ['light', 'dark'] as const) {
        document.documentElement.dataset.lmTheme = theme;
        await player.updateComplete;
        await expectAxeClean();
      }
    },
  );

  it('does not overflow a narrow container or a mobile viewport', async () => {
    setViewport('mobile');
    const host = document.createElement('div');
    host.style.maxInlineSize = '320px';
    const player = createPlayer('video');
    host.append(player);
    document.body.append(host);
    await player.updateComplete;

    const root = document.documentElement;
    expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
    expect(player.getBoundingClientRect().width).toBeLessThanOrEqual(320);
  });

  it('keeps controls usable in RTL', async () => {
    document.documentElement.dir = 'rtl';
    const player = createPlayer('video');
    await player.updateComplete;

    const play = player.shadowRoot?.querySelector<HTMLButtonElement>('[part~="play"]');
    expect(play?.getAttribute('aria-label')).toBe('Play');
    play?.focus();
    expect(player.shadowRoot?.activeElement).toBe(play);
    expect(player.getBoundingClientRect().width).toBeGreaterThan(0);
  });
});
