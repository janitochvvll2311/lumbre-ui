import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './media-player.js';
import type { LmMediaPlayer } from './media-player.js';
import { mediaPlayerStyles } from './media-player.styles.js';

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

afterEach(async () => {
  resetViewport();
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  await configureLumbreLocalization({ locale: 'en' });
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

  it('localizes controls, exposes loading/error states and supports forced colors', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const player = createPlayer('video');
    player.label = '';
    player.loading = true;
    await player.updateComplete;

    const base = player.shadowRoot?.querySelector('.base');
    expect(base?.getAttribute('aria-label')).toBe('Reproductor multimedia');
    expect(base?.getAttribute('aria-busy')).toBe('true');
    expect(player.shadowRoot?.querySelector('[part~="loading"]')?.textContent).toContain(
      'Cargando contenido multimedia',
    );
    expect(player.shadowRoot?.querySelector('[part~="play"]')?.getAttribute('aria-label')).toBe(
      'Reproducir',
    );
    expect(player.shadowRoot?.querySelector('[part~="mute"]')?.getAttribute('aria-label')).toBe(
      'Silenciar',
    );
    expect(player.shadowRoot?.querySelector('[part~="progress"]')?.getAttribute('aria-label')).toBe(
      'Buscar',
    );
    expect(player.shadowRoot?.querySelector('[part~="volume"]')?.getAttribute('aria-label')).toBe(
      'Volumen',
    );
    expect(
      player.shadowRoot?.querySelector('[part~="fullscreen"]')?.getAttribute('aria-label'),
    ).toBe('Pantalla completa');
    expect(player.shadowRoot?.querySelector('[part~="chapters"]')?.getAttribute('aria-label')).toBe(
      'Capítulos',
    );
    const captions = player.shadowRoot?.querySelector<HTMLSelectElement>('[part~="captions"]');
    expect(captions?.getAttribute('aria-label')).toBe('Subtítulos');
    expect(captions?.options[0]?.textContent).toContain('Subtítulos desactivados');
    expect(player.matches(':dir(rtl)')).toBe(true);
    expect(player.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    player.loading = false;
    await player.updateComplete;
    const styles = mediaPlayerStyles.cssText;
    expect(styles).toContain('container-type: inline-size');
    expect(styles).toContain('@container');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    expect(styles).toContain('min-block-size: 2.75rem');
    expect(styles).not.toContain('min-block-size: 2rem;');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();

    const video = player.shadowRoot?.querySelector('video');
    if (video) {
      Object.defineProperty(video, 'error', {
        configurable: true,
        value: { code: 0, message: '' },
      });
      video.dispatchEvent(new Event('error'));
    }
    await player.updateComplete;
    const alert = player.shadowRoot?.querySelector('[part~="message"]');
    expect(alert?.getAttribute('role')).toBe('alert');
    expect(alert?.textContent).toContain('Falló la reproducción multimedia.');
    await configureLumbreLocalization({ locale: 'en' });
  });
});
