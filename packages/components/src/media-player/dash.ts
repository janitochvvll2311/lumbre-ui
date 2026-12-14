import { msg } from '@lumbre-ui/core/i18n';
import type { MediaAdapter, MediaQualityLevel } from './media-types.js';

/**
 * Opt-in DASH adapter backed by dash.js.
 *
 * `dashjs` is an optional peer: apps that never import this subpath do not pay
 * for it. Quality levels come from the manifest and automatic switching stays
 * enabled until the user selects a fixed level. A bounded recovery retries the
 * source on playback errors. DRM is not handled by this adapter.
 *
 * @example
 * ```ts
 * import { dashMediaAdapter } from '@lumbre-ui/components/media-player/dash';
 *
 * player.adapter = dashMediaAdapter();
 * player.src = 'https://example.com/manifest.mpd';
 * ```
 */
export function dashMediaAdapter(): MediaAdapter {
  return {
    id: 'dash',
    test: (source) => /\.mpd(\?|#|$)/i.test(source),
    async mount(context) {
      let module: typeof import('dashjs');
      try {
        module = await import('dashjs');
      } catch {
        throw new Error(
          msg('Install dashjs to use the DASH adapter.', { id: 'media.dash.missing' }),
        );
      }
      const dashjs = module.default;
      const player = dashjs.MediaPlayer().create();
      let recoveries = 0;
      let mediaType: 'video' | 'audio' = 'video';
      let qualities: MediaQualityLevel[] = [];

      const readLevels = (): MediaQualityLevel[] => {
        const video = player.getBitrateInfoListFor('video');
        const audio = player.getBitrateInfoListFor('audio');
        const source = video.length > 0 ? video : audio;
        mediaType = video.length > 0 ? 'video' : 'audio';
        return source.map((level, index) => ({
          id: index,
          label: level.height ? `${level.height}p` : `Level ${index + 1}`,
          ...(level.height ? { height: level.height } : {}),
          ...(level.bitrate ? { bitrate: level.bitrate } : {}),
        }));
      };

      player.on('streamInitialized', () => {
        qualities = readLevels();
        context.update({ qualities, quality: -1, loading: false });
      });
      player.on('qualityChangeRendered', (...args: unknown[]) => {
        const event = args[0] as { newQuality?: number } | undefined;
        if (typeof event?.newQuality === 'number') {
          context.update({ quality: event.newQuality });
        }
      });
      player.on('error', () => {
        if (recoveries < 2) {
          recoveries += 1;
          player.attachSource(context.source);
          return;
        }
        context.update({
          loading: false,
          error: msg('DASH playback failed.', { id: 'media.dash.error' }),
        });
      });
      player.initialize(context.media, context.source, false);

      return {
        selectQuality(index: number) {
          if (index < 0) {
            player.setAutoSwitchQualityFor?.(mediaType, true);
            context.update({ quality: -1 });
            return;
          }
          const level = qualities[index];
          if (!level) return;
          player.setAutoSwitchQualityFor?.(mediaType, false);
          player.setQualityFor(mediaType, Number(level.id));
        },
        destroy() {
          player.destroy();
          context.media.removeAttribute('src');
        },
      };
    },
  };
}
